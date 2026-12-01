"""
Engine 3 (Operating Systems): Dedicated Query Handler Worker Process.
Runs in an independent OS process, processing incoming search requests via IPC.
"""

import multiprocessing
import logging
from typing import Dict, Any, List
from backend.engine2_search.inverted_index import InvertedIndex
from backend.engine2_search.boolean_search import BooleanSearchEngine
from backend.engine2_search.tfidf_ranker import TFIDFRanker
from backend.engine3_os.ipc import IPCMessage

logger = logging.getLogger(__name__)


def run_query_handler_worker(
    task_queue: multiprocessing.Queue,
    result_queue: multiprocessing.Queue
) -> None:
    """
    Main loop for the Query Handler Process.
    Consumes IPC search requests and publishes evaluated candidate IDs.
    """
    index = InvertedIndex()
    index.load_from_disk()
    boolean_engine = BooleanSearchEngine(index)
    tfidf_engine = TFIDFRanker(index)

    while True:
        try:
            msg_dict = task_queue.get()
            if msg_dict is None or msg_dict.get("action") == "SHUTDOWN":
                logger.info("Query Handler process received SHUTDOWN signal.")
                break

            msg = IPCMessage.from_dict(msg_dict)
            action = msg.action
            response_payload: Dict[str, Any] = {}

            if action == "SYNC_INDEX":
                reloaded = index.load_from_disk()
                response_payload = {"synced": reloaded, "stats": index.get_stats()}
                msg.status = "SUCCESS"

            elif action == "SEARCH_BOOLEAN":
                query_str = msg.payload.get("query", "")
                matched_ids = boolean_engine.search(query_str)
                response_payload = {
                    "query": query_str,
                    "matched_ids": matched_ids,
                    "count": len(matched_ids)
                }
                msg.status = "SUCCESS"

            elif action == "SEARCH_TFIDF":
                query_str = msg.payload.get("query", "")
                top_k = msg.payload.get("top_k", 20)
                ranked_items = tfidf_engine.rank(query_str, top_k=top_k)
                # Formats: list of {"patent_id": str, "score": float, "matched_terms": list[str]}
                response_payload = {
                    "query": query_str,
                    "ranked_results": [
                        {"patent_id": item[0], "score": item[1], "matched_terms": item[2]}
                        for item in ranked_items
                    ],
                    "count": len(ranked_items)
                }
                msg.status = "SUCCESS"

            else:
                msg.status = "ERROR"
                msg.error = f"Unknown action: {action}"

            msg.payload = response_payload
            result_queue.put(msg.to_dict())

        except Exception as e:
            logger.error(f"Error in Query Handler process loop: {e}")
            err_msg = IPCMessage(
                action="ERROR",
                status="FAILED",
                error=str(e)
            )
            result_queue.put(err_msg.to_dict())
