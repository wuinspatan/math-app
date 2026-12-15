import time

import pytest
from fastapi.testclient import TestClient

from core import sandbox
from main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_diff_works(client):
    r = client.post("/api/py/calculus/diff", json={"expression": "x**3"})
    assert r.status_code == 200
    assert r.json()["result"] == "3*x**2"


def test_limit_works(client):
    r = client.post("/api/py/calculus/limit", json={"expression": "sin(x)/x", "value": "0"})
    assert r.status_code == 200
    assert r.json()["result"] == "1"


def test_limit_at_infinity(client):
    r = client.post("/api/py/calculus/limit", json={"expression": "1/x", "value": "∞"})
    assert r.status_code == 200
    assert r.json()["result"] == "0"


def test_limit_value_must_be_number(client):
    r = client.post("/api/py/calculus/limit", json={"expression": "x", "value": "y"})
    assert r.status_code == 422


def test_laplace_works(client):
    r = client.post("/api/py/laplace", json={"expression": "exp(-3*t)"})
    assert r.status_code == 200
    assert r.json()["result"] == "1/(s + 3)"


def test_code_injection_is_rejected(client):
    r = client.post(
        "/api/py/calculus/diff",
        json={"expression": "__import__('os').system('touch /tmp/pwned')"},
    )
    assert r.status_code == 422


def test_expensive_input_times_out_and_server_recovers(client):
    start = time.monotonic()
    r = client.post("/api/py/calculus/diff", json={"expression": "9**9**9**9"})
    elapsed = time.monotonic() - start
    assert r.status_code == 422
    assert "stopped" in r.json()["detail"]
    assert elapsed < sandbox.COMPUTE_TIMEOUT_SECONDS + 5

    r = client.post("/api/py/calculus/diff", json={"expression": "x**2"})
    assert r.status_code == 200
    assert r.json()["result"] == "2*x"


# ── Newer tools ───────────────────────────────────────────────────────────────

def test_health(client):
    assert client.get("/api/py").json()["status"] == "ok"


def test_indefinite_integral(client):
    r = client.post("/api/py/integral", json={"expression": "3x^2 + 2x"})
    assert r.status_code == 200
    assert r.json()["result"] == "x**3 + x**2"
    assert r.json()["result_latex"].endswith("+ C")


def test_definite_integral(client):
    r = client.post("/api/py/integral", json={"expression": "sin(x)", "lower": "0", "upper": "pi"})
    assert r.status_code == 200
    assert r.json()["result"] == "2"


def test_improper_integral(client):
    r = client.post("/api/py/integral", json={"expression": "1/x^2", "lower": "1", "upper": "oo"})
    assert r.json()["result"] == "1"


def test_integral_uses_e(client):
    r = client.post("/api/py/integral", json={"expression": "x e^x"})
    assert r.status_code == 200
    assert r.json()["result"] in {"(x - 1)*exp(x)", "x*exp(x) - exp(x)"}


def test_integral_rejects_code(client):
    r = client.post("/api/py/integral", json={"expression": "__import__('os')"})
    assert r.status_code == 422


def test_solve_quadratic(client):
    r = client.post("/api/py/solve", json={"equation": "x^2 - 5x + 6 = 0"})
    assert r.status_code == 200
    assert sorted(r.json()["solutions"]) == ["2", "3"]


def test_solve_complex_roots(client):
    r = client.post("/api/py/solve", json={"equation": "x^2 + 1"})
    assert sorted(r.json()["solutions"]) == ["-I", "I"]


def test_solve_needs_x(client):
    r = client.post("/api/py/solve", json={"equation": "2 = 3"})
    assert r.status_code == 422


def test_solve_scientific_notation_kept(client):
    r = client.post("/api/py/solve", json={"equation": "x = 1e3"})
    assert r.json()["solutions"] == ["1000.00000000000"] or r.json()["solutions"] == ["1000"]
