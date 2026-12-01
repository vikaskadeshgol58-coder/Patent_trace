"""Shared module exports."""
from backend.shared.models import PatentRecord, SearchResultItem, SearchResponse
from backend.shared.text_utils import TextProcessor
from backend.shared.config import (
    BASE_DIR, BACKEND_DIR, DATA_DIR, INDEX_DIR, FRONTEND_DIR,
    MONGODB_URI, MONGODB_DB_NAME, MONGODB_COLLECTION,
    INVERTED_INDEX_FILE, CORPUS_STATS_FILE, INDEX_CHECKPOINT_FILE
)

__all__ = [
    "PatentRecord",
    "SearchResultItem",
    "SearchResponse",
    "TextProcessor",
    "BASE_DIR",
    "BACKEND_DIR",
    "DATA_DIR",
    "INDEX_DIR",
    "FRONTEND_DIR",
    "MONGODB_URI",
    "MONGODB_DB_NAME",
    "MONGODB_COLLECTION",
    "INVERTED_INDEX_FILE",
    "CORPUS_STATS_FILE",
    "INDEX_CHECKPOINT_FILE"
]
