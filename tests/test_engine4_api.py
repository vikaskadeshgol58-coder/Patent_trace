"""
Unit tests for Engine 4: API Integration Layer & Evaluations.
Verifies:
- HTTP REST API endpoints
- Boolean and TF-IDF search responses with JSON schemas
- Precision and Recall evaluation across benchmark queries
- Workload latency measurements
- End-to-end integration across Engine 1, 2, and 3
"""

import json
import unittest
from backend.api.app import create_app


class TestEngine4API(unittest.TestCase):
    """Test suite for Engine 4 API integration layer."""

    @classmethod
    def setUpClass(cls):
        # Create test app with direct synchronous execution (without background worker processes)
        cls.app = create_app(enable_os_workers=False)
        cls.client = cls.app.test_client()
        # Ensure fresh index is built and loaded from sample patents
        cls.client.post("/api/index/rebuild")

    def test_health_endpoint(self):
        """Test GET /api/health endpoint."""
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["status"], "HEALTHY")
        self.assertIn("engine1_dbms", data["engines"])
        self.assertIn("engine2_search", data["engines"])
        self.assertIn("engine3_os", data["engines"])
        self.assertIn("engine4_web_se", data["engines"])

    def test_list_patents_endpoint(self):
        """Test GET /api/patents endpoint."""
        res = self.client.get("/api/patents?limit=5")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn("patents", data)
        self.assertGreaterEqual(data["total"], 1)

    def test_search_boolean_endpoint(self):
        """Test POST /api/search/boolean endpoint."""
        payload = {"query": "solar AND cell"}
        res = self.client.post("/api/search/boolean", json=payload)
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["search_type"], "boolean")
        self.assertIsInstance(data["results"], list)
        self.assertGreaterEqual(data["total_hits"], 1)

    def test_search_tfidf_endpoint(self):
        """Test POST /api/search/tfidf endpoint."""
        payload = {"query": "lithium ion battery solid-state", "top_k": 3}
        res = self.client.post("/api/search/tfidf", json=payload)
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["search_type"], "tfidf")
        self.assertIsInstance(data["results"], list)
        self.assertGreaterEqual(data["total_hits"], 1)
        # Check snippet presence
        self.assertTrue(len(data["results"][0]["snippet"]) > 0)

    def test_precision_recall_evaluation_endpoint(self):
        """Test POST /api/evaluate/precision-recall endpoint."""
        res = self.client.post("/api/evaluate/precision-recall")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["queries_evaluated_count"], 17)
        self.assertGreater(data["macro_average_precision"], 0.0)
        self.assertGreater(data["macro_average_recall"], 0.0)

    def test_latency_evaluation_endpoint(self):
        """Test POST /api/evaluate/latency endpoint."""
        res = self.client.post("/api/evaluate/latency")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn("light", data["workloads"])
        self.assertIn("medium", data["workloads"])
        self.assertIn("heavy", data["workloads"])

    def test_crash_recovery_endpoint(self):
        """Test POST /api/os/crash-test endpoint."""
        res = self.client.post("/api/os/crash-test")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["step_1_crash_simulation"]["status"], "CRASH_SIMULATED")
        self.assertFalse(data["step_2_integrity_after_crash"]["is_valid"])
        self.assertTrue(data["step_4_final_integrity"]["is_valid"])


if __name__ == "__main__":
    unittest.main()
