"""
Engine 4: HTTP API Routes and System Integration.
Integrates Engine 1 (DBMS), Engine 2 (Search), and Engine 3 (OS Process Management).
"""

import time
from flask import Blueprint, request, jsonify
from typing import Dict, Any, List

from backend.shared.models import SearchResultItem, SearchResponse
from backend.shared.text_utils import TextProcessor
from backend.engine1_dbms.repository import PatentRepository
from backend.engine2_search.inverted_index import InvertedIndex
from backend.engine2_search.boolean_search import BooleanSearchEngine
from backend.engine2_search.tfidf_ranker import TFIDFRanker
from backend.engine2_search.benchmark import RetrievalBenchmark
from backend.engine3_os.coordinator import ProcessCoordinator
from backend.engine3_os.crash_recovery import CrashRecoveryManager
from backend.api.evaluation import SystemEvaluator

api_blueprint = Blueprint("api", __name__, url_prefix="/api")

# Singletons initialized by app.py
repo: PatentRepository = None  # type: ignore
index: InvertedIndex = None  # type: ignore
boolean_engine: BooleanSearchEngine = None  # type: ignore
tfidf_engine: TFIDFRanker = None  # type: ignore
coordinator: ProcessCoordinator = None  # type: ignore


def init_api_services(
    _repo: PatentRepository,
    _index: InvertedIndex,
    _coordinator: ProcessCoordinator
) -> None:
    """Initializes shared service singletons for API routing."""
    global repo, index, boolean_engine, tfidf_engine, coordinator
    repo = _repo
    index = _index
    boolean_engine = BooleanSearchEngine(index)
    tfidf_engine = TFIDFRanker(index)
    coordinator = _coordinator


# --- 1. System Health ---
@api_blueprint.route("/health", methods=["GET"])
def health():
    """Returns real-time health and integration status across all engines."""
    db_status = repo.db_conn.get_status()
    index_stats = index.get_stats()
    os_status = coordinator.get_process_status() if coordinator else {}

    return jsonify({
        "status": "HEALTHY",
        "system": "Patent Trace Search Engine",
        "engines": {
            "engine1_dbms": db_status,
            "engine2_search": index_stats,
            "engine3_os": os_status,
            "engine4_web_se": {"api_version": "1.0", "status": "ONLINE"}
        }
    })


# --- 2. Patent Records (Engine 1 DBMS) ---
@api_blueprint.route("/patents", methods=["GET"])
def list_patents():
    """Lists stored patent records with optional limit/offset."""
    limit = int(request.args.get("limit", 50))
    offset = int(request.args.get("offset", 0))

    all_docs = repo.get_all_patents()
    total = len(all_docs)
    sliced = all_docs[offset: offset + limit]

    return jsonify({
        "total": total,
        "offset": offset,
        "limit": limit,
        "patents": [p.to_dict() for p in sliced]
    })


@api_blueprint.route("/patents/<patent_id>", methods=["GET"])
def get_patent(patent_id: str):
    """Fetches complete metadata and text for a single patent document."""
    p = repo.get_patent_by_id(patent_id)
    if not p:
        return jsonify({"error": "Patent not found", "patent_id": patent_id}), 404
    return jsonify(p.to_dict())


# --- 3. Boolean Search (Engine 2 + Engine 3) ---
@api_blueprint.route("/search/boolean", methods=["POST"])
def search_boolean():
    """
    Executes a Boolean search (AND, OR, NOT) using inverted index set operations.
    Returns matched patent documents with verbatim text snippets.
    """
    start_time = time.perf_counter()
    data = request.get_json(silent=True) or {}
    query_str = data.get("query", "").strip()

    if not query_str:
        return jsonify({"error": "Query string is required"}), 400

    # Route via Engine 3 OS Coordinator if active, fallback to direct in-memory engine
    if coordinator and coordinator.is_running:
        matched_ids = coordinator.search_boolean_via_ipc(query_str)
    else:
        matched_ids = boolean_engine.search(query_str)

    # Extract search terms for snippet highlighting
    query_terms = TextProcessor.tokenize(query_str)

    results: List[SearchResultItem] = []
    for pid in matched_ids:
        doc = repo.get_patent_by_id(pid)
        if not doc:
            continue
        snippet = TextProcessor.extract_snippet(doc.description or doc.abstract, query_terms)
        results.append(SearchResultItem(
            patent_id=doc.patent_id,
            title=doc.title,
            abstract=doc.abstract,
            score=1.0,  # Exact Boolean match
            matched_terms=query_terms,
            snippet=snippet,
            source_url=doc.source_url,
            applicant=doc.applicant,
            publication_date=doc.publication_date
        ))

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0
    response = SearchResponse(
        query=query_str,
        search_type="boolean",
        total_hits=len(results),
        execution_time_ms=elapsed_ms,
        results=results
    )
    return jsonify(response.to_dict())


# --- 4. TF-IDF Ranked Search (Engine 2 + Engine 3) ---
@api_blueprint.route("/search/tfidf", methods=["POST"])
def search_tfidf():
    """
    Executes a TF-IDF relevance-ranked search, returning documents in descending score order.
    """
    start_time = time.perf_counter()
    data = request.get_json(silent=True) or {}
    query_str = data.get("query", "").strip()
    top_k = int(data.get("top_k", 20))

    if not query_str:
        return jsonify({"error": "Query string is required"}), 400

    # Route via Engine 3 OS Coordinator if active, fallback to direct in-memory engine
    if coordinator and coordinator.is_running:
        ranked_data = coordinator.search_tfidf_via_ipc(query_str, top_k=top_k)
        ranked_items = [
            (item["patent_id"], item["score"], item["matched_terms"])
            for item in ranked_data
        ]
    else:
        ranked_items = tfidf_engine.rank(query_str, top_k=top_k)

    results: List[SearchResultItem] = []
    for pid, score, matched_terms in ranked_items:
        doc = repo.get_patent_by_id(pid)
        if not doc:
            continue
        snippet = TextProcessor.extract_snippet(doc.description or doc.abstract, matched_terms)
        results.append(SearchResultItem(
            patent_id=doc.patent_id,
            title=doc.title,
            abstract=doc.abstract,
            score=score,
            matched_terms=matched_terms,
            snippet=snippet,
            source_url=doc.source_url,
            applicant=doc.applicant,
            publication_date=doc.publication_date
        ))

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0
    response = SearchResponse(
        query=query_str,
        search_type="tfidf",
        total_hits=len(results),
        execution_time_ms=elapsed_ms,
        results=results
    )
    return jsonify(response.to_dict())


# --- 5. Index Management & Persistence (Engine 2 + Engine 3) ---
@api_blueprint.route("/index/rebuild", methods=["POST"])
def rebuild_index():
    """Rebuilds the inverted index from all patent records currently in MongoDB."""
    all_docs = repo.get_all_patents()
    if coordinator and coordinator.is_running:
        result = coordinator.build_index_via_ipc(all_docs)
    else:
        count = index.build_index(all_docs)
        index.save_to_disk()
        result = {"indexed_count": count, "stats": index.get_stats()}

    # Synchronize primary in-memory index
    index.load_from_disk()
    return jsonify({"status": "SUCCESS", "result": result})


@api_blueprint.route("/index/status", methods=["GET"])
def index_status():
    """Returns index statistics."""
    return jsonify(index.get_stats())


# --- 6. DBMS Scan vs. Inverted Index Benchmark (DBMS vs. DSA) ---
@api_blueprint.route("/benchmark/scan-vs-index", methods=["GET"])
def benchmark_retrieval():
    """Compares direct document linear scanning vs. inverted index hash table lookup."""
    term = request.args.get("term", "battery")
    all_docs = repo.get_all_patents()
    comparison = RetrievalBenchmark.compare(term, all_docs, index)
    return jsonify(comparison)


# --- 7. Software Engineering Evaluations (Engine 4) ---
@api_blueprint.route("/evaluate/precision-recall", methods=["POST"])
def evaluate_precision_recall():
    """Evaluates search accuracy using Precision and Recall across 17 benchmark queries."""
    evaluation = SystemEvaluator.evaluate_precision_recall(boolean_engine, tfidf_engine)
    return jsonify(evaluation)


@api_blueprint.route("/evaluate/latency", methods=["POST"])
def evaluate_latency():
    """Measures API search latency across Light, Medium, and Heavy workloads."""
    workload_report = SystemEvaluator.evaluate_workload_latency(tfidf_engine)
    return jsonify(workload_report)


# --- 8. OS Crash & Recovery Test (Engine 3 OS) ---
@api_blueprint.route("/os/crash-test", methods=["POST"])
def os_crash_test():
    """Simulates mid-write index crash, checks integrity failure, and restores index."""
    # Step 1: Simulate crash
    crash_info = CrashRecoveryManager.simulate_mid_write_crash()
    # Step 2: Verify integrity fails
    is_valid_after_crash, failure_reason = CrashRecoveryManager.verify_integrity()
    # Step 3: Execute recovery
    recovery_info = CrashRecoveryManager.recover_index(repo=repo)
    # Step 4: Verify integrity is restored
    is_valid_final, final_reason = CrashRecoveryManager.verify_integrity()

    # Re-sync in-memory index
    index.load_from_disk()
    if coordinator and coordinator.is_running:
        coordinator.sync_query_handler()

    return jsonify({
        "step_1_crash_simulation": crash_info,
        "step_2_integrity_after_crash": {
            "is_valid": is_valid_after_crash,
            "diagnostic": failure_reason
        },
        "step_3_recovery_execution": recovery_info,
        "step_4_final_integrity": {
            "is_valid": is_valid_final,
            "diagnostic": final_reason
        }
    })
