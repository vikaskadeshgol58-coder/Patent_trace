"""
Engine 3 (Operating Systems): Inter-Process Communication (IPC) Protocol.
Defines message schemas and utilities for queue-based IPC between OS processes.
"""

import time
from dataclasses import dataclass, field, asdict
from typing import Any, Dict, Optional


@dataclass
class IPCMessage:
    """Standardized message packet transmitted across IPC channels."""
    action: str
    payload: Dict[str, Any] = field(default_factory=dict)
    message_id: str = field(default_factory=lambda: str(time.time_ns()))
    timestamp: float = field(default_factory=time.time)
    status: str = "PENDING"
    error: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "IPCMessage":
        return cls(
            action=data.get("action", ""),
            payload=data.get("payload", {}),
            message_id=data.get("message_id", str(time.time_ns())),
            timestamp=data.get("timestamp", time.time()),
            status=data.get("status", "PENDING"),
            error=data.get("error")
        )
