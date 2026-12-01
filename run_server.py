"""
Patent Trace Server Runner.
Launches the integrated Patent Trace application (Engines 1-4).

Usage:
    python run_server.py
"""

import sys
import os

# Add root directory to sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from backend.api.app import create_app
from backend.shared.config import API_HOST, API_PORT, DEBUG

if __name__ == "__main__":
    print("\n" + "=" * 70)
    print("      PATENT TRACE — MULTI-PROCESS PATENT SEARCH ENGINE")
    print("      Integrating DBMS, DSA, Discrete Math, OS, SE & Web Tech")
    print("=" * 70)
    print("  Engine 1 (DBMS):          backend/engine1_dbms/ [ACTIVE]")
    print("  Engine 2 (DSA + D.Math):  backend/engine2_search/ [ACTIVE]")
    print("  Engine 3 (OS Management): backend/engine3_os/ [ACTIVE]")
    print("  Engine 4 (Web + SE Int.): backend/api/ [ACTIVE]")
    print("=" * 70)
    print(f"  --> Local Web UI:    http://{API_HOST}:{API_PORT}")
    print(f"  --> System Health:   http://{API_HOST}:{API_PORT}/api/health")
    print(f"  --> Boolean Search:  POST http://{API_HOST}:{API_PORT}/api/search/boolean")
    print(f"  --> TF-IDF Search:   POST http://{API_HOST}:{API_PORT}/api/search/tfidf")
    print(f"  --> Benchmarks:      GET  http://{API_HOST}:{API_PORT}/api/benchmark/scan-vs-index")
    print(f"  --> Precision/Recall:POST http://{API_HOST}:{API_PORT}/api/evaluate/precision-recall")
    print("=" * 70 + "\n")

    app = create_app(enable_os_workers=True)
    app.run(host=API_HOST, port=API_PORT, debug=DEBUG)
