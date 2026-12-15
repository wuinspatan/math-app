"""
routers/integrals.py
POST /api/py/integral  – indefinite or definite integral with steps.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from core.integrals import compute_integral

router = APIRouter()


class IntegralRequest(BaseModel):
    expression: str
    lower: str | None = None
    upper: str | None = None


@router.post("")
def integral(req: IntegralRequest):
    try:
        return compute_integral(req.expression, req.lower, req.upper)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
