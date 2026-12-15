"""
routers/algebra.py
POST /api/py/solve  – solve an equation in x with steps.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from core.algebra import solve_equation
from core.sandbox import ComputeFailed, ComputeTimeout, run_limited

router = APIRouter()


class SolveRequest(BaseModel):
    equation: str


@router.post("")
def solve(req: SolveRequest):
    try:
        return run_limited(solve_equation, req.equation)
    except (ValueError, ComputeTimeout, ComputeFailed) as exc:
        raise HTTPException(status_code=422, detail=str(exc))
