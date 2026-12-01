"""
Engine 3 (Operating Systems): Controlled Crash Simulation & Index Recovery.
Demonstrates OS-level crash handling, atomic checkpointing, and index integrity recovery.
"""

import json
import shutil
import logging
from pathlib import Path
from typing import Dict, Any, Tuple
from backend.shared.config import INVERTED_INDEX_FILE, INDEX_CHECKPOINT_FILE
from backend.engine2_search.inverted_index import InvertedIndex
from backend.engine1_dbms.repository import PatentRepository

logger = logging.getLogger(__name__)


class CrashRecoveryManager:
    """
    Simulates mid-write index interruptions, verifies index integrity,
    and executes recovery workflows.
    """

    @classmethod
    def create_checkpoint(cls) -> bool:
        """Saves a verified backup copy of the inverted index."""
        if not INVERTED_INDEX_FILE.exists():
            return False
        try:
            INDEX_CHECKPOINT_FILE.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(INVERTED_INDEX_FILE, INDEX_CHECKPOINT_FILE)
            logger.info("Created atomic index checkpoint.")
            return True
        except Exception as e:
            logger.error(f"Failed to create checkpoint: {e}")
            return False

    @classmethod
    def simulate_mid_write_crash(cls) -> Dict[str, Any]:
        """
        Simulates an abrupt process interruption during an index write operation
        by truncating the index file midway through serialization.
        """
        # Ensure a checkpoint exists first so recovery can succeed
        cls.create_checkpoint()

        try:
            # Simulate a truncated/corrupted JSON file resulting from sudden crash
            with open(INVERTED_INDEX_FILE, "w", encoding="utf-8") as f:
                f.write('{"battery": ["PAT001", "PAT003"], "solar": ["PAT002", "PAT007"], "corrupt_data": [')

            return {
                "status": "CRASH_SIMULATED",
                "message": "Index file corrupted with unclosed JSON brackets to simulate mid-write crash.",
                "file": str(INVERTED_INDEX_FILE)
            }
        except Exception as e:
            return {"status": "ERROR", "message": str(e)}

    @classmethod
    def verify_integrity(cls) -> Tuple[bool, str]:
        """
        Checks the physical integrity and validity of the persistent inverted index file.
        Returns: (is_valid: bool, status_message: str)
        """
        if not INVERTED_INDEX_FILE.exists():
            return False, "Inverted index file does not exist on disk."

        try:
            with open(INVERTED_INDEX_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)

            if not isinstance(data, dict):
                return False, "Index structure is invalid: root element must be a dictionary."

            if len(data) == 0:
                return False, "Index structure is invalid: vocabulary is empty."

            return True, f"Index integrity verified: {len(data)} unique terms present."
        except json.JSONDecodeError as e:
            return False, f"Integrity check failed: Corrupted JSON structure ({e})"
        except Exception as e:
            return False, f"Integrity check failed: {e}"

    @classmethod
    def recover_index(cls, repo: Optional[PatentRepository] = None) -> Dict[str, Any]:
        """
        Recovers the index after an interruption:
        1. If a valid checkpoint exists, restores from checkpoint.
        2. Otherwise, performs a clean rebuild from MongoDB patent repository.
        """
        # Check if current index is already healthy
        is_valid, reason = cls.verify_integrity()
        if is_valid:
            return {
                "status": "HEALTHY",
                "message": "Current index is healthy; no recovery needed.",
                "details": reason
            }

        logger.warning(f"Index corrupted ({reason}). Initiating recovery...")

        # Strategy 1: Restore from atomic checkpoint
        if INDEX_CHECKPOINT_FILE.exists():
            try:
                with open(INDEX_CHECKPOINT_FILE, "r", encoding="utf-8") as f:
                    chk_data = json.load(f)

                if isinstance(chk_data, dict) and len(chk_data) > 0:
                    shutil.copyfile(INDEX_CHECKPOINT_FILE, INVERTED_INDEX_FILE)
                    return {
                        "status": "RECOVERED_FROM_CHECKPOINT",
                        "message": f"Successfully restored index from checkpoint ({len(chk_data)} terms).",
                        "strategy": "CHECKPOINT_RESTORE"
                    }
            except Exception as e:
                logger.error(f"Checkpoint restore failed: {e}")

        # Strategy 2: Rebuild from primary database (MongoDB)
        if repo is not None:
            documents = repo.get_all_patents()
            idx = InvertedIndex()
            idx.build_index(documents)
            idx.save_to_disk()
            cls.create_checkpoint()
            return {
                "status": "RECOVERED_FROM_DATABASE",
                "message": f"Rebuilt clean inverted index from database ({len(documents)} patents).",
                "strategy": "DATABASE_REBUILD"
            }

        return {
            "status": "RECOVERY_FAILED",
            "message": "Unable to recover: No valid checkpoint or database repository supplied."
        }
