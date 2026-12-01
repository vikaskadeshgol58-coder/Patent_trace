"""
Engine 1: Patent Data Management (DBMS).
Provides MongoDB connection, document storage, validation, metadata, and CRUD operations.
"""

from backend.engine1_dbms.connection import DatabaseConnection
from backend.engine1_dbms.repository import PatentRepository
from backend.engine1_dbms.validator import PatentValidator
from backend.engine1_dbms.sample_loader import load_initial_patents, SAMPLE_PATENTS_DATA

__all__ = [
    "DatabaseConnection",
    "PatentRepository",
    "PatentValidator",
    "load_initial_patents",
    "SAMPLE_PATENTS_DATA"
]
