"""
Unit tests for Engine 3: Indexing Process & Resource Management (Operating Systems).
Verifies:
- IPC Message schemas and serialization
- Crash recovery manager: checkpointing, mid-write interruption simulation, integrity checks, and recovery
"""

import unittest
from backend.shared.models import PatentRecord
from backend.engine3_os.ipc import IPCMessage
from backend.engine3_os.crash_recovery import CrashRecoveryManager
from backend.engine1_dbms.repository import PatentRepository
from backend.engine2_search.inverted_index import InvertedIndex


class TestEngine3OS(unittest.TestCase):
    """Test suite for Engine 3 (Operating Systems)."""

    def setUp(self):
        self.repo = PatentRepository()
        self.doc = PatentRecord(
            patent_id="OS_TEST_1",
            title="Operating Systems Memory Controller",
            abstract="Hardware memory controller with atomic bus arbitration.",
            description="IPC and memory bus arbitration unit."
        )
        self.repo.insert_patent(self.doc)

        # Build clean initial index and checkpoint
        index = InvertedIndex()
        index.build_index([self.doc])
        index.save_to_disk()
        CrashRecoveryManager.create_checkpoint()

    def tearDown(self):
        self.repo.delete_patent("OS_TEST_1")

    def test_ipc_message_protocol(self):
        """Test IPC message creation, serialization, and deserialization."""
        msg = IPCMessage(
            action="SEARCH_BOOLEAN",
            payload={"query": "memory AND arbitration"}
        )
        d = msg.to_dict()
        self.assertEqual(d["action"], "SEARCH_BOOLEAN")
        self.assertEqual(d["status"], "PENDING")

        reconstructed = IPCMessage.from_dict(d)
        self.assertEqual(reconstructed.action, "SEARCH_BOOLEAN")
        self.assertEqual(reconstructed.payload["query"], "memory AND arbitration")

    def test_crash_simulation_and_recovery(self):
        """
        Tests the controlled OS interruption test:
        1. Verify initial health
        2. Simulate mid-write crash
        3. Verify integrity check detects corruption
        4. Execute recovery and verify health restored
        """
        # Step 1: Verify index is initially healthy
        is_healthy_before, _ = CrashRecoveryManager.verify_integrity()
        self.assertTrue(is_healthy_before)

        # Step 2: Simulate crash (truncates file mid-write)
        crash_result = CrashRecoveryManager.simulate_mid_write_crash()
        self.assertEqual(crash_result["status"], "CRASH_SIMULATED")

        # Step 3: Integrity verification must fail
        is_healthy_after_crash, failure_reason = CrashRecoveryManager.verify_integrity()
        self.assertFalse(is_healthy_after_crash)
        self.assertIn("Corrupted JSON", failure_reason)

        # Step 4: Execute recovery (restores from checkpoint)
        recovery_result = CrashRecoveryManager.recover_index(repo=self.repo)
        self.assertIn(recovery_result["status"], ("RECOVERED_FROM_CHECKPOINT", "RECOVERED_FROM_DATABASE"))

        # Step 5: Verify integrity is restored
        is_healthy_final, _ = CrashRecoveryManager.verify_integrity()
        self.assertTrue(is_healthy_final)


if __name__ == "__main__":
    unittest.main()
