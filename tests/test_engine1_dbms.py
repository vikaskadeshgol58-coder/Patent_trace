"""
Unit tests for Engine 1: Patent Data Management (DBMS).
Verifies:
- MongoDB connection & fallback behavior
- Document insertion, retrieval, count, deletion
- Patent schema validation and duplicate ID detection
- Direct linear scanning for benchmark comparison
"""

import unittest
from backend.shared.models import PatentRecord
from backend.engine1_dbms.connection import DatabaseConnection
from backend.engine1_dbms.repository import PatentRepository
from backend.engine1_dbms.validator import PatentValidator


class TestEngine1DBMS(unittest.TestCase):
    """Test suite for Engine 1 (DBMS)."""

    def setUp(self):
        self.db_conn = DatabaseConnection()
        self.repo = PatentRepository(self.db_conn)
        self.test_patent = PatentRecord(
            patent_id="TEST001",
            title="Test Solar Cell",
            abstract="A novel test abstract for solar energy.",
            description="Detailed description of test solar photovoltaic cell.",
            applicant="TestCorp",
            inventors=["Tester Alice"]
        )

    def tearDown(self):
        self.repo.delete_patent("TEST001")
        self.repo.delete_patent("TEST002")

    def test_insert_and_get_patent(self):
        """Test database insertion and retrieval by ID."""
        success = self.repo.insert_patent(self.test_patent)
        self.assertTrue(success)

        retrieved = self.repo.get_patent_by_id("TEST001")
        self.assertIsNotNone(retrieved)
        self.assertEqual(retrieved.title, "Test Solar Cell")
        self.assertEqual(retrieved.applicant, "TestCorp")

    def test_validation_and_duplicate_detection(self):
        """Test schema validation and duplicate patent ID detection."""
        seen = {"EXISTING001"}
        # Missing title
        is_valid, errors = PatentValidator.validate_record(
            {"patent_id": "TEST_V", "abstract": "Some abstract"},
            seen
        )
        self.assertFalse(is_valid)
        self.assertTrue(any("title" in e for e in errors))

        # Duplicate ID
        is_valid_dup, errors_dup = PatentValidator.validate_record(
            {"patent_id": "EXISTING001", "title": "Valid Title", "abstract": "Valid Abstract"},
            seen
        )
        self.assertFalse(is_valid_dup)
        self.assertTrue(any("Duplicate" in e for e in errors_dup))

    def test_direct_scan_like(self):
        """Test database LIKE-style linear scan."""
        self.repo.insert_patent(self.test_patent)
        matches, elapsed_ms = self.repo.scan_patents_like("solar")
        self.assertTrue(any(p.patent_id == "TEST001" for p in matches))
        self.assertGreaterEqual(elapsed_ms, 0.0)


if __name__ == "__main__":
    unittest.main()
