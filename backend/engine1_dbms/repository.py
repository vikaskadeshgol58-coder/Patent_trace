"""
Engine 1 (DBMS): Patent Repository for data storage, metadata retrieval, and DBMS queries.
"""

import time
import logging
from typing import List, Optional, Dict, Any, Tuple
from backend.shared.models import PatentRecord
from backend.engine1_dbms.connection import DatabaseConnection
from backend.engine1_dbms.validator import PatentValidator

logger = logging.getLogger(__name__)


class PatentRepository:
    """
    Data Access Object (DAO) providing database operations for patent documents.
    Operates seamlessly over live MongoDB or local persistent store.
    """

    def __init__(self, db_conn: Optional[DatabaseConnection] = None):
        self.db_conn = db_conn or DatabaseConnection()

    def insert_patent(self, patent: PatentRecord) -> bool:
        """Inserts or updates a patent record."""
        doc = patent.to_dict()
        if self.db_conn.is_connected and self.db_conn.collection is not None:
            try:
                self.db_conn.collection.replace_one(
                    {"patent_id": patent.patent_id},
                    doc,
                    upsert=True
                )
                return True
            except Exception as e:
                logger.error(f"MongoDB insert error for {patent.patent_id}: {e}")
                return False
        else:
            self.db_conn._fallback_store[patent.patent_id] = doc
            self.db_conn._save_fallback()
            return True

    def insert_many_patents(self, patents: List[PatentRecord]) -> int:
        """Bulk inserts a list of patent records."""
        count = 0
        for p in patents:
            if self.insert_patent(p):
                count += 1
        return count

    def get_patent_by_id(self, patent_id: str) -> Optional[PatentRecord]:
        """Retrieves a single patent document by its patent_id."""
        pid = str(patent_id).strip()
        if self.db_conn.is_connected and self.db_conn.collection is not None:
            try:
                doc = self.db_conn.collection.find_one({"patent_id": pid}, {"_id": 0})
                return PatentRecord.from_dict(doc) if doc else None
            except Exception as e:
                logger.error(f"MongoDB fetch error for {pid}: {e}")
                return None
        else:
            doc = self.db_conn._fallback_store.get(pid)
            return PatentRecord.from_dict(doc) if doc else None

    def get_all_patents(self) -> List[PatentRecord]:
        """Fetches all stored patent records."""
        records: List[PatentRecord] = []
        if self.db_conn.is_connected and self.db_conn.collection is not None:
            try:
                cursor = self.db_conn.collection.find({}, {"_id": 0})
                for doc in cursor:
                    records.append(PatentRecord.from_dict(doc))
            except Exception as e:
                logger.error(f"MongoDB get_all error: {e}")
        else:
            for doc in self.db_conn._fallback_store.values():
                records.append(PatentRecord.from_dict(doc))
        return records

    def count_patents(self) -> int:
        """Returns total count of patent records."""
        if self.db_conn.is_connected and self.db_conn.collection is not None:
            try:
                return self.db_conn.collection.count_documents({})
            except Exception as e:
                logger.error(f"MongoDB count error: {e}")
                return 0
        return len(self.db_conn._fallback_store)

    def delete_patent(self, patent_id: str) -> bool:
        """Deletes a patent by ID."""
        pid = str(patent_id).strip()
        if self.db_conn.is_connected and self.db_conn.collection is not None:
            try:
                res = self.db_conn.collection.delete_one({"patent_id": pid})
                return res.deleted_count > 0
            except Exception as e:
                logger.error(f"MongoDB delete error for {pid}: {e}")
                return False
        else:
            if pid in self.db_conn._fallback_store:
                del self.db_conn._fallback_store[pid]
                self.db_conn._save_fallback()
                return True
            return False

    def scan_patents_like(self, query_term: str) -> Tuple[List[PatentRecord], float]:
        """
        Executes a direct database linear scan (LIKE / substring match across fields).
        Used for the DBMS benchmark evaluation comparing scanning vs. inverted indexing.
        Returns: (matching_records, execution_time_ms)
        """
        start_time = time.perf_counter()
        term = query_term.lower().strip()
        matches: List[PatentRecord] = []

        all_patents = self.get_all_patents()
        for p in all_patents:
            searchable_text = f"{p.title} {p.abstract} {p.description}".lower()
            if term in searchable_text:
                matches.append(p)

        elapsed_ms = (time.perf_counter() - start_time) * 1000.0
        return matches, elapsed_ms
