"""
MathApp – FastAPI Backend
Entry point: configures CORS and registers all routers.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

from routers import converters, matrix, laplace, calculus, integrals, algebra

load_dotenv()

# ── App ────────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="MathApp API",
    description="Number Converter, Matrix Calculator, and Laplace Transform engine",
    version="2.0.0",
    # Served under /api/py so the same paths work locally and on Vercel.
    docs_url="/api/py/docs",
    openapi_url="/api/py/openapi.json",
)

# ── CORS ───────────────────────────────────────────────────────────────────────
# In development, allow everything.
# In production, set ALLOWED_ORIGINS in your environment variables.
allowed_origins_raw = os.getenv("ALLOWED_ORIGINS", "*")
allowed_origins = (
    [o.strip() for o in allowed_origins_raw.split(",")]
    if allowed_origins_raw != "*"
    else ["*"]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────────────────────────
app.include_router(converters.router, prefix="/api/py/convert", tags=["Converter"])
app.include_router(matrix.router, prefix="/api/py/matrix", tags=["Matrix"])
app.include_router(laplace.router, prefix="/api/py/laplace", tags=["Laplace"])
app.include_router(calculus.router, prefix="/api/py/calculus", tags=["Calculus"])
app.include_router(integrals.router, prefix="/api/py/integral", tags=["Calculus"])
app.include_router(algebra.router, prefix="/api/py/solve", tags=["Algebra"])


# ── Health check ───────────────────────────────────────────────────────────────
@app.get("/api/py", tags=["Health"])
def root():
    return {"status": "ok", "message": "MathApp API is running"}
