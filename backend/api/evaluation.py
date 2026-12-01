"""
Engine 4 Integration Layer: Search Accuracy & Latency Evaluation.
Implements:
1. Precision and Recall evaluation across 17 labeled test queries with ground truth.
2. API latency benchmarking across 3 distinct workload levels (Light, Medium, Heavy).
"""

import time
from typing import Dict, Any, List
from backend.shared.models import PatentRecord
from backend.engine2_search.boolean_search import BooleanSearchEngine
from backend.engine2_search.tfidf_ranker import TFIDFRanker

# Benchmark Suite: 17 Labeled Queries with Ground-Truth Relevance Judgments
BENCHMARK_QUERIES = [
    {
        "query_id": "Q01",
        "query": "solid-state battery lithium",
        "search_type": "tfidf",
        "expected_relevant": ["PAT001"]
    },
    {
        "query_id": "Q02",
        "query": "photovoltaic solar cell",
        "search_type": "tfidf",
        "expected_relevant": ["PAT002"]
    },
    {
        "query_id": "Q03",
        "query": "neural network systolic array",
        "search_type": "tfidf",
        "expected_relevant": ["PAT003"]
    },
    {
        "query_id": "Q04",
        "query": "glucose biosensor micro-needle",
        "search_type": "tfidf",
        "expected_relevant": ["PAT004"]
    },
    {
        "query_id": "Q05",
        "query": "quantum dot light emitting diode",
        "search_type": "tfidf",
        "expected_relevant": ["PAT005"]
    },
    {
        "query_id": "Q06",
        "query": "autonomous vehicle lidar point-cloud",
        "search_type": "tfidf",
        "expected_relevant": ["PAT006"]
    },
    {
        "query_id": "Q07",
        "query": "distributed ledger peer-to-peer energy",
        "search_type": "tfidf",
        "expected_relevant": ["PAT007"]
    },
    {
        "query_id": "Q08",
        "query": "cryogenic cooling superconducting",
        "search_type": "tfidf",
        "expected_relevant": ["PAT008"]
    },
    {
        "query_id": "Q09",
        "query": "microfluidic nucleic acid diagnostic",
        "search_type": "tfidf",
        "expected_relevant": ["PAT009"]
    },
    {
        "query_id": "Q10",
        "query": "gallium nitride power semiconductor switch",
        "search_type": "tfidf",
        "expected_relevant": ["PAT010"]
    },
    {
        "query_id": "Q11",
        "query": "wind turbine pitch control",
        "search_type": "tfidf",
        "expected_relevant": ["PAT011"]
    },
    {
        "query_id": "Q12",
        "query": "optical coherence tomography intravascular probe",
        "search_type": "tfidf",
        "expected_relevant": ["PAT012"]
    },
    {
        "query_id": "Q13",
        "query": "carbon capture mineralization reactor",
        "search_type": "tfidf",
        "expected_relevant": ["PAT013"]
    },
    {
        "query_id": "Q14",
        "query": "graphene desalination membrane",
        "search_type": "tfidf",
        "expected_relevant": ["PAT014"]
    },
    {
        "query_id": "Q15",
        "query": "quantum computing topological qubit",
        "search_type": "tfidf",
        "expected_relevant": ["PAT015"]
    },
    {
        "query_id": "Q16",
        "query": "solar AND cell",
        "search_type": "boolean",
        "expected_relevant": ["PAT002"]
    },
    {
        "query_id": "Q17",
        "query": "solar OR wind",
        "search_type": "boolean",
        "expected_relevant": ["PAT002", "PAT007", "PAT011"]
    }
]


class SystemEvaluator:
    """Evaluates search accuracy and performance for Software Engineering validation."""

    @classmethod
    def evaluate_precision_recall(
        cls,
        boolean_engine: BooleanSearchEngine,
        tfidf_engine: TFIDFRanker
    ) -> Dict[str, Any]:
        """
        Calculates Precision, Recall, and F1 score across the 17 benchmark queries.
        Precision = |Retrieved ∩ Relevant| / |Retrieved|
        Recall    = |Retrieved ∩ Relevant| / |Relevant|
        """
        query_evaluations: List[Dict[str, Any]] = []
        total_precision = 0.0
        total_recall = 0.0

        for bq in BENCHMARK_QUERIES:
            q_str = bq["query"]
            expected = set(bq["expected_relevant"])
            s_type = bq["search_type"]

            start_t = time.perf_counter()
            if s_type == "boolean":
                retrieved_ids = boolean_engine.search(q_str)
            else:
                ranked = tfidf_engine.rank(q_str, top_k=5)
                retrieved_ids = [item[0] for item in ranked]
            exec_time_ms = (time.perf_counter() - start_t) * 1000.0

            retrieved_set = set(retrieved_ids)
            intersection = retrieved_set.intersection(expected)

            prec = len(intersection) / len(retrieved_set) if retrieved_set else 0.0
            rec = len(intersection) / len(expected) if expected else 0.0
            f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0

            total_precision += prec
            total_recall += rec

            query_evaluations.append({
                "query_id": bq["query_id"],
                "query": q_str,
                "search_type": s_type,
                "retrieved_count": len(retrieved_ids),
                "relevant_count": len(expected),
                "true_positives": len(intersection),
                "precision": round(prec, 4),
                "recall": round(rec, 4),
                "f1_score": round(f1, 4),
                "latency_ms": round(exec_time_ms, 3)
            })

        n = len(BENCHMARK_QUERIES)
        avg_precision = total_precision / n
        avg_recall = total_recall / n
        avg_f1 = (2 * avg_precision * avg_recall / (avg_precision + avg_recall)) if (avg_precision + avg_recall) > 0 else 0.0

        return {
            "queries_evaluated_count": n,
            "macro_average_precision": round(avg_precision, 4),
            "macro_average_recall": round(avg_recall, 4),
            "macro_average_f1": round(avg_f1, 4),
            "query_details": query_evaluations
        }

    @classmethod
    def evaluate_workload_latency(
        cls,
        tfidf_engine: TFIDFRanker
    ) -> Dict[str, Any]:
        """
        Measures search execution latency across three workload levels:
        - Light Workload:   10 consecutive queries
        - Medium Workload:  50 consecutive queries
        - Heavy Workload:  100 consecutive queries
        """
        test_queries = [
            "battery", "solar", "quantum", "sensor", "semiconductor",
            "cooling", "neural", "lidar", "membrane", "reactor"
        ]

        workload_configs = {
            "light": 10,
            "medium": 50,
            "heavy": 100
        }

        results: Dict[str, Any] = {}

        for level, count in workload_configs.items():
            latencies_ms: List[float] = []
            overall_start = time.perf_counter()

            for i in range(count):
                q = test_queries[i % len(test_queries)]
                t0 = time.perf_counter()
                tfidf_engine.rank(q, top_k=5)
                latencies_ms.append((time.perf_counter() - t0) * 1000.0)

            total_wall_time_s = time.perf_counter() - overall_start
            throughput_qps = count / max(total_wall_time_s, 0.001)

            results[level] = {
                "request_count": count,
                "avg_latency_ms": round(sum(latencies_ms) / len(latencies_ms), 3),
                "min_latency_ms": round(min(latencies_ms), 3),
                "max_latency_ms": round(max(latencies_ms), 3),
                "throughput_qps": round(throughput_qps, 1)
            }

        return {
            "workloads": results,
            "status": "SUCCESS"
        }
