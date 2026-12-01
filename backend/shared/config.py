"""
Configuration settings for Patent Trace.
"""

import os
from pathlib import Path

# Base Paths
BASE_DIR = Path(__file__).resolve().parent.parent.parent
BACKEND_DIR = BASE_DIR / "backend"
DATA_DIR = BASE_DIR / "data"
INDEX_DIR = DATA_DIR / "index"
FRONTEND_DIR = BASE_DIR / "frontend"

# Ensure runtime directories exist
DATA_DIR.mkdir(parents=True, exist_ok=True)
INDEX_DIR.mkdir(parents=True, exist_ok=True)

# MongoDB Configuration
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME", "patent_trace_db")
MONGODB_COLLECTION = os.getenv("MONGODB_COLLECTION", "patents")

# API Server Configuration
API_HOST = os.getenv("API_HOST", "127.0.0.1")
API_PORT = int(os.getenv("API_PORT", "5000"))
DEBUG = os.getenv("DEBUG", "True").lower() in ("true", "1")

# Index Persistence Files
INVERTED_INDEX_FILE = INDEX_DIR / "inverted_index.json"
CORPUS_STATS_FILE = INDEX_DIR / "corpus_stats.json"
INDEX_CHECKPOINT_FILE = INDEX_DIR / "index_checkpoint.json"
