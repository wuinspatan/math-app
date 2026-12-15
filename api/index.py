"""
Vercel Python serverless entry point.

Vercel serves this file at /api. Next.js rewrites every /api/py/* request here
(see next.config.js), and FastAPI routes it using the original path.
The actual app lives in backend/ so it can still be run locally with uvicorn.
"""

import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "backend"))

from main import app  # noqa: E402,F401
