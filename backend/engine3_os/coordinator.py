"""
Engine 3 (Operating Systems): Process Coordinator.
Spawns, coordinates, and manages the Indexer Process and Query Handler Process.
Handles IPC message routing and process lifecycle.
"""

import time
import logging
import multiprocessing
from typing import Dict, Any, Optional, List
from backend.shared.models import PatentRecord
from backend.engine3_os.ipc import IPCMessage
from backend.engine3_os.indexer_process import run_indexer_worker
from backend.engine3_os.query_handler_process import run_query_handler_worker

logger = logging.getLogger(__name__)


class ProcessCoordinator:
    """
    Operating Systems Process Manager.
    Coordinates distinct Indexer and Query Handler processes over IPC channels.
    """

    def __init__(self, autostart: bool = True):
        self.indexer_task_q = multiprocessing.Queue()
        self.indexer_result_q = multiprocessing.Queue()
        self.query_task_q = multiprocessing.Queue()
        self.query_result_q = multiprocessing.Queue()

        self.indexer_proc: Optional[multiprocessing.Process] = None
        self.query_proc: Optional[multiprocessing.Process] = None
        self.is_running: bool = False

        if autostart:
            self.start_processes()

    def start_processes(self) -> None:
        """Spawns the separate Indexer and Query Handler OS processes."""
        if self.is_running:
            return

        try:
            self.indexer_proc = multiprocessing.Process(
                target=run_indexer_worker,
                args=(self.indexer_task_q, self.indexer_result_q),
                daemon=True,
                name="PatentTrace-IndexerProcess"
            )
            self.indexer_proc.start()

            self.query_proc = multiprocessing.Process(
                target=run_query_handler_worker,
                args=(self.query_task_q, self.query_result_q),
                daemon=True,
                name="PatentTrace-QueryHandlerProcess"
            )
            self.query_proc.start()

            self.is_running = True
            logger.info("Engine 3 OS processes spawned successfully.")
        except Exception as e:
            logger.error(f"Failed to spawn OS processes: {e}")
            self.is_running = False

    def build_index_via_ipc(self, documents: List[PatentRecord], timeout: float = 8.0) -> Dict[str, Any]:
        """Dispatches an index build job to the Indexer process over IPC."""
        doc_dicts = [d.to_dict() for d in documents]
        msg = IPCMessage(action="BUILD_INDEX", payload={"documents": doc_dicts})
        self.indexer_task_q.put(msg.to_dict())

        try:
            res_dict = self.indexer_result_q.get(timeout=timeout)
            res = IPCMessage.from_dict(res_dict)
            # Synchronize Query Handler's in-memory index
            self.sync_query_handler()
            return res.payload
        except Exception as e:
            logger.error(f"IPC timeout/error on BUILD_INDEX: {e}")
            return {"error": str(e), "status": "TIMEOUT"}

    def search_boolean_via_ipc(self, query: str, timeout: float = 4.0) -> List[str]:
        """Dispatches a Boolean query to the Query Handler process over IPC."""
        msg = IPCMessage(action="SEARCH_BOOLEAN", payload={"query": query})
        self.query_task_q.put(msg.to_dict())

        try:
            res_dict = self.query_result_q.get(timeout=timeout)
            res = IPCMessage.from_dict(res_dict)
            return res.payload.get("matched_ids", [])
        except Exception as e:
            logger.error(f"IPC timeout/error on SEARCH_BOOLEAN: {e}")
            return []

    def search_tfidf_via_ipc(self, query: str, top_k: int = 20, timeout: float = 4.0) -> List[Dict[str, Any]]:
        """Dispatches a TF-IDF query to the Query Handler process over IPC."""
        msg = IPCMessage(action="SEARCH_TFIDF", payload={"query": query, "top_k": top_k})
        self.query_task_q.put(msg.to_dict())

        try:
            res_dict = self.query_result_q.get(timeout=timeout)
            res = IPCMessage.from_dict(res_dict)
            return res.payload.get("ranked_results", [])
        except Exception as e:
            logger.error(f"IPC timeout/error on SEARCH_TFIDF: {e}")
            return []

    def sync_query_handler(self, timeout: float = 3.0) -> bool:
        """Notifies Query Handler to reload index from disk."""
        msg = IPCMessage(action="SYNC_INDEX")
        self.query_task_q.put(msg.to_dict())
        try:
            res_dict = self.query_result_q.get(timeout=timeout)
            return res_dict.get("status") == "SUCCESS"
        except Exception:
            return False

    def get_process_status(self) -> Dict[str, Any]:
        """Inspects status of the worker processes."""
        return {
            "indexer_process_alive": bool(self.indexer_proc and self.indexer_proc.is_alive()),
            "query_handler_process_alive": bool(self.query_proc and self.query_proc.is_alive()),
            "indexer_pid": self.indexer_proc.pid if self.indexer_proc else None,
            "query_handler_pid": self.query_proc.pid if self.query_proc else None,
            "coordinator_running": self.is_running
        }

    def shutdown(self) -> None:
        """Gracefully terminates worker processes."""
        if not self.is_running:
            return

        try:
            self.indexer_task_q.put({"action": "SHUTDOWN"})
            self.query_task_q.put({"action": "SHUTDOWN"})
            time.sleep(0.1)

            if self.indexer_proc and self.indexer_proc.is_alive():
                self.indexer_proc.terminate()
            if self.query_proc and self.query_proc.is_alive():
                self.query_proc.terminate()
        except Exception as e:
            logger.warning(f"Error during process shutdown: {e}")
        finally:
            self.is_running = False
