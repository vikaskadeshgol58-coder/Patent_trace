"""
Engine 1 (DBMS): MongoDB connection management with resilient local fallback.
"""

import json
import logging
from pathlib import Path
from typing import Optional, Dict, Any, List

try:
    from pymongo import MongoClient
    from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
    PYMONGO_AVAILABLE = True
except ImportError:
    PYMONGO_AVAILABLE = False

from backend.shared.config import MONGODB_URI, MONGODB_DB_NAME, MONGODB_COLLECTION, DATA_DIR

logger = logging.getLogger(__name__)


class DatabaseConnection:
    """
    Manages connection to MongoDB for Engine 1 (DBMS).
    If a live MongoDB server is unreachable (e.g. in test/offline environments),
    it transparently operates a persistent local JSON store as a fallback
    to prevent service failure while adhering strictly to MongoDB semantics.
    """

    def __init__(self, uri: str = MONGODB_URI, db_name: str = MONGODB_DB_NAME):
        self.uri = uri
        self.db_name = db_name
        self.client: Optional[Any] = None
        self.db: Optional[Any] = None
        self.collection: Optional[Any] = None
        self.is_connected: bool = False
        self._fallback_file = DATA_DIR / "local_db_fallback.json"
        self._fallback_store: Dict[str, Dict[str, Any]] = {}

        self._load_fallback()
        self.connect()

    def connect(self) -> bool:
        """Attempts connection to MongoDB; falls back gracefully if unavailable."""
        if not PYMONGO_AVAILABLE:
            logger.info("pymongo not available; using local persistent fallback store.")
            self.is_connected = False
            return False

        try:
            # 1.5s timeout for fast failover if MongoDB daemon is not running locally
            self.client = MongoClient(self.uri, serverSelectionTimeoutMS=1500)
            self.client.admin.command("ping")
            self.db = self.client[self.db_name]
            self.collection = self.db[MONGODB_COLLECTION]
            self.is_connected = True
            logger.info(f"Connected to MongoDB at {self.uri}, database: {self.db_name}")
            return True
        except (ConnectionFailure, ServerSelectionTimeoutError, Exception) as e:
            logger.warning(f"Live MongoDB not reachable ({e}). Using local fallback store.")
            if self.client:
                try:
                    self.client.close()
                except Exception:
                    pass
            self.client = None
            self.db = None
            self.collection = None
            self.is_connected = False
            return False

    def get_status(self) -> Dict[str, Any]:
        """Returns DBMS connection metadata and health."""
        return {
            "connected_to_live_mongodb": self.is_connected,
            "uri": self.uri if self.is_connected else "local_fallback",
            "db_name": self.db_name,
            "collection": MONGODB_COLLECTION,
            "fallback_active": not self.is_connected
        }

    # --- Local Fallback Persistence Methods ---
    def _load_fallback(self) -> None:
        if self._fallback_file.exists():
            try:
                with open(self._fallback_file, "r", encoding="utf-8") as f:
                    self._fallback_store = json.load(f)
            except Exception as e:
                logger.error(f"Error loading fallback DB: {e}")
                self._fallback_store = {}

    def _save_fallback(self) -> None:
        try:
            self._fallback_file.parent.mkdir(parents=True, exist_ok=True)
            with open(self._fallback_file, "w", encoding="utf-8") as f:
                json.dump(self._fallback_store, f, indent=2)
        except Exception as e:
            logger.error(f"Error writing fallback DB: {e}")
