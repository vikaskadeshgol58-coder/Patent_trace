"""
Engine 4: Patent Search Interface & System Evaluation (Software Engineering + Web Technology).
Serves as the integration layer unifying Engine 1, Engine 2, and Engine 3.
"""

from backend.api.app import create_app
from backend.api.routes import api_blueprint
from backend.api.evaluation import SystemEvaluator

__all__ = [
    "create_app",
    "api_blueprint",
    "SystemEvaluator"
]
