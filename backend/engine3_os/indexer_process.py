"""
Engine 3 (Operating Systems): Dedicated Indexer Worker Process.
Runs in an independent OS process, processing indexing jobs via IPC queue.
"""

import multiprocessing
import logging
from typing import Dict, Any, List
from backend.shared.models import PatentRecord
from backend.engine2_search.inverted_index import InvertedIndex
from backend.engine3_os.ipc import IPCMessage

logger = logging.getLogger(__name__)


def run_indexer_worker(
    task_queue: multiprocessing.Queue,
    result_queue: multiprocessing.Queue
) -> None:
    """
    Main loop for the Indexer Process.
    Consumes IPC messages from task_queue and publishes results to result_queue.
    """
    index = InvertedIndex()
    # Try reloading persistent index on process start
    index.load_from_disk()

    while True:
        try:
            msg_dict = task_queue.get()
            if msg_dict is None or msg_dict.get("action") == "SHUTDOWN":
                logger.info("Indexer process received SHUTDOWN signal.")
                break

            msg = IPCMessage.from_dict(msg_dict)
            action = msg.action
            response_payload: Dict[str, Any] = {}

            if action == "BUILD_INDEX":
                raw_docs = msg.payload.get("documents", [])
                doc_objs = [PatentRecord.from_dict(d) for d in raw_docs]
                indexed_count = index.build_index(doc_objs)
                persisted = index.save_to_disk()
                response_payload = {
                    "indexed_count": indexed_count,
                    "persisted_to_disk": persisted,
                    "stats": index.get_stats()
                }
                msg.status = "SUCCESS"

            elif action == "ADD_DOCUMENT":
                raw_doc = msg.payload.get("document", {})
                doc_obj = PatentRecord.from_dict(raw_doc)
                index.index_document(doc_obj)
                index.save_to_disk()
                response_payload = {"status": "document_added", "patent_id": doc_obj.patent_id}
                msg.status = "SUCCESS"

            elif action == "GET_STATS":
                response_payload = index.get_stats()
                msg.status = "SUCCESS"

            elif action == "RELOAD_INDEX":
                reloaded = index.load_from_disk()
                response_payload = {"reloaded": reloaded, "stats": index.get_stats()}
                msg.status = "SUCCESS"

            else:
                msg.status = "ERROR"
                msg.error = f"Unknown action: {action}"

            msg.payload = response_payload
            result_queue.put(msg.to_dict())

        except Exception as e:
            logger.error(f"Error in Indexer process loop: {e}")
            err_msg = IPCMessage(
                action="ERROR",
                status="FAILED",
                error=str(e)
            )
            result_queue.put(err_msg.to_dict())
