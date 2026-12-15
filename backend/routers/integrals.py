"""
routers/integrals.py
POST /api/py/integral  – indefinite or definite integral with steps.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from core.integrals import compute_integral
from core.sandbox import ComputeFailed, ComputeTimeout, run_limited

router = APIRouter()


class IntegralRequest(BaseModel):
    expression: str
    lower: str | None = None
    upper: str | None = None


@router.post("")
def integral(req: IntegralRequest):
    try:
        return run_limited(compute_integral, req.expression, req.lower, req.upper)
    except (ValueError, ComputeTimeout, ComputeFailed) as exc:
        raise HTTPException(status_code=422, detail=str(exc))
