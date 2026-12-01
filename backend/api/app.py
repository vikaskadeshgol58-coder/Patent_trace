"""
Engine 4: Flask Application Entry Point.
Serves both the backend REST API endpoints and the frontend application.
"""

import os
import logging
from flask import Flask, send_from_directory
from backend.shared.config import BASE_DIR, FRONTEND_DIR, API_HOST, API_PORT, DEBUG
from backend.engine1_dbms.connection import DatabaseConnection
from backend.engine1_dbms.repository import PatentRepository
from backend.engine1_dbms.sample_loader import load_initial_patents
from backend.engine2_search.inverted_index import InvertedIndex
from backend.engine3_os.coordinator import ProcessCoordinator
from backend.api.routes import api_blueprint, init_api_services

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("PatentTrace")


def create_app(enable_os_workers: bool = True) -> Flask:
    """Factory creating and configuring the Patent Trace Flask application."""
    dist_dir = FRONTEND_DIR / "dist"
    static_root = dist_dir if dist_dir.exists() else FRONTEND_DIR
    app = Flask(__name__, static_folder=str(static_root), static_url_path="")

    # 1. Initialize Engine 1: DBMS
    db_conn = DatabaseConnection()
    repo = PatentRepository(db_conn)
    # Seed initial patent collection if repository is empty
    load_initial_patents(repo)

    # 2. Initialize Engine 2: Search & Retrieval
    index = InvertedIndex()
    loaded = index.load_from_disk()
    all_docs = repo.get_all_patents()
    if not loaded or len(index.all_doc_ids) == 0:
        index.build_index(all_docs)
        index.save_to_disk()

    # 3. Initialize Engine 3: OS Process Management
    # Controlled by flag so unit tests can avoid background multiprocessing if desired
    coordinator = ProcessCoordinator(autostart=enable_os_workers)

    # 4. Initialize Engine 4 API Services
    init_api_services(repo, index, coordinator)
    app.register_blueprint(api_blueprint)

    # 5. Serve Frontend Application
    @app.route("/")
    def index_page():
        return send_from_directory(str(static_root), "index.html")

    @app.route("/landing")
    def standalone_landing():
        root_landing = BASE_DIR / "index.html"
        if root_landing.exists():
            return send_from_directory(str(BASE_DIR), "index.html")
        return send_from_directory(str(static_root), "index.html")

    @app.route("/<path:path>")
    def static_files(path):
        target = static_root / path
        if target.exists():
            return send_from_directory(str(static_root), path)
        return send_from_directory(str(static_root), "index.html")

    return app


if __name__ == "__main__":
    app = create_app(enable_os_workers=True)
    print("\n" + "=" * 65)
    print(f"  PATENT TRACE SERVER LAUNCHED")
    print(f"  Frontend URL: http://{API_HOST}:{API_PORT}")
    print(f"  API Health:   http://{API_HOST}:{API_PORT}/api/health")
    print(f"  Search API:   http://{API_HOST}:{API_PORT}/api/search/tfidf")
    print("=" * 65 + "\n")
    app.run(host=API_HOST, port=API_PORT, debug=DEBUG)
