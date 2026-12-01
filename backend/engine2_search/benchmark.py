"""
Engine 2 (DSA + Discrete Mathematics): Retrieval Benchmark.
Compares direct database/collection scanning vs. inverted index lookup.
Demonstrates the algorithmic efficiency difference between O(N) scan and O(1) indexed lookup.
"""

import time
from typing import Dict, Any, List
from backend.shared.models import PatentRecord
from backend.engine2_search.inverted_index import InvertedIndex


class RetrievalBenchmark:
    """Evaluates search latency of direct scanning versus indexed retrieval."""

    @staticmethod
    def compare(
        query_term: str,
        documents: List[PatentRecord],
        index: InvertedIndex
    ) -> Dict[str, Any]:
        """
        Runs both direct scanning and inverted index retrieval for the same term.
        Returns detailed timing, speedup ratio, and match counts.
        """
        term = query_term.lower().strip()

        # 1. Direct Linear Document Scan (O(N * text_length))
        start_scan = time.perf_counter()
        scan_hits = []
        for doc in documents:
            text = f"{doc.title} {doc.abstract} {doc.description}".lower()
            if term in text:
                scan_hits.append(doc.patent_id)
        scan_time_ms = (time.perf_counter() - start_scan) * 1000.0

        # 2. Inverted Index Hash Map Lookup (O(1))
        start_index = time.perf_counter()
        index_hits = index.get_posting_list(term)
        index_time_ms = (time.perf_counter() - start_index) * 1000.0

        # Calculate speedup ratio
        speedup = (scan_time_ms / max(index_time_ms, 0.0001))

        return {
            "query_term": term,
            "total_documents_tested": len(documents),
            "direct_scan": {
                "algorithm": "Linear Search O(N)",
                "execution_time_ms": round(scan_time_ms, 4),
                "hits_count": len(scan_hits),
                "matched_ids": scan_hits
            },
            "inverted_index": {
                "algorithm": "Hash Map Inverted Index O(1)",
                "execution_time_ms": round(index_time_ms, 4),
                "hits_count": len(index_hits),
                "matched_ids": index_hits
            },
            "speedup_factor": round(speedup, 2)
        }
