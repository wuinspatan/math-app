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
    r = client.post("/calculus/diff", json={"expression": "x**3"})
    assert r.status_code == 200
    assert r.json()["result"] == "3*x**2"


def test_limit_works(client):
    r = client.post("/calculus/limit", json={"expression": "sin(x)/x", "value": "0"})
    assert r.status_code == 200
    assert r.json()["result"] == "1"


def test_limit_at_infinity(client):
    r = client.post("/calculus/limit", json={"expression": "1/x", "value": "∞"})
    assert r.status_code == 200
    assert r.json()["result"] == "0"


def test_limit_value_must_be_number(client):
    r = client.post("/calculus/limit", json={"expression": "x", "value": "y"})
    assert r.status_code == 422


def test_laplace_works(client):
    r = client.post("/laplace", json={"expression": "exp(-3*t)"})
    assert r.status_code == 200
    assert r.json()["result"] == "1/(s + 3)"


def test_code_injection_is_rejected(client):
    r = client.post(
        "/calculus/diff",
        json={"expression": "__import__('os').system('touch /tmp/pwned')"},
    )
    assert r.status_code == 422


def test_expensive_input_times_out_and_server_recovers(client):
    start = time.monotonic()
    r = client.post("/calculus/diff", json={"expression": "9**9**9**9"})
    elapsed = time.monotonic() - start
    assert r.status_code == 422
    assert "stopped" in r.json()["detail"]
    assert elapsed < sandbox.COMPUTE_TIMEOUT_SECONDS + 5

    r = client.post("/calculus/diff", json={"expression": "x**2"})
    assert r.status_code == 200
    assert r.json()["result"] == "2*x"
