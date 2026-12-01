"""
Engine 3: Indexing Process & Resource Management (Operating Systems).
Provides OS multi-process Indexer, Query Handler, IPC messaging, and crash/recovery testing.
"""

from backend.engine3_os.ipc import IPCMessage
from backend.engine3_os.indexer_process import run_indexer_worker
from backend.engine3_os.query_handler_process import run_query_handler_worker
from backend.engine3_os.coordinator import ProcessCoordinator
from backend.engine3_os.crash_recovery import CrashRecoveryManager

__all__ = [
    "IPCMessage",
    "run_indexer_worker",
    "run_query_handler_worker",
    "ProcessCoordinator",
    "CrashRecoveryManager"
]
