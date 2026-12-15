import pytest
import sympy as sp

x = sp.Symbol("x")


def _parse(s: str):
    return sp.sympify(s, locals={"x": x})


# ── /calculus/diff ─────────────────────────────────────────────────────────────

@pytest.mark.parametrize(
    "expression,expected",
    [
        ("x**2 + 3*x + 5", "2*x + 3"),
        ("sin(x)", "cos(x)"),
        ("exp(2*x)", "2*exp(2*x)"),
        ("ln(x)", "1/x"),
        ("5*x**3", "15*x**2"),
        ("(x+1)**3", "3*(x+1)**2"),
        ("2**x", "2**x*log(2)"),
        ("7", "0"),
    ],
)
def test_diff(client, expression, expected):
    r = client.post("/api/py/calculus/diff", json={"expression": expression})
    assert r.status_code == 200
    body = r.json()
    assert sp.simplify(_parse(body["result"]) - _parse(expected)) == 0
    assert body["steps"][0].startswith(r"\text{Goal")
    assert body["result_latex"] in body["steps"][-1]


def test_diff_unparseable(client):
    r = client.post("/api/py/calculus/diff", json={"expression": "x +* 2"})
    assert r.status_code == 422
    assert "Could not parse" in r.json()["detail"]


# ── /calculus/limit: limits that exist ────────────────────────────────────────

@pytest.mark.parametrize(
    "expression,value,expected",
    [
        ("x**2", "2", "4"),
        ("sin(x)/x", "0", "1"),
        ("(x**2 - 1)/(x - 1)", "1", "2"),
        ("1/x**2", "0", "oo"),      # both sides -> +oo
        ("-1/x**2", "0", "-oo"),
        ("1/x", "oo", "0"),
        ("1/x", "-oo", "0"),
        ("1/x", "∞", "0"),          # unicode infinity
        ("(1 + 1/x)**x", "oo", "E"),
    ],
)
def test_limit_exists(client, expression, value, expected):
    r = client.post("/api/py/calculus/limit", json={"expression": expression, "value": value})
    assert r.status_code == 200
    body = r.json()
    assert body["exists"] is True
    assert _parse(body["result"]) == _parse(expected)


def test_limit_finite_target_reports_both_sides(client):
    body = client.post("/api/py/calculus/limit", json={"expression": "sin(x)/x", "value": "0"}).json()
    assert body["left_limit"] == "1"
    assert body["right_limit"] == "1"


def test_limit_infinite_target_has_no_one_sided_fields(client):
    body = client.post("/api/py/calculus/limit", json={"expression": "1/x", "value": "oo"}).json()
    assert "left_limit" not in body
    assert "right_limit" not in body


# ── /calculus/limit: two-sided limits that do not exist ───────────────────────

@pytest.mark.parametrize(
    "expression,value,left,right",
    [
        ("1/x", "0", "-oo", "oo"),          # used to return oo (right side only)
        ("Abs(x)/x", "0", "-1", "1"),
        ("exp(1/x)", "0", "0", "oo"),
        ("Heaviside(x)", "0", "0", "1"),
        ("1/(x - 2)", "2", "-oo", "oo"),
    ],
)
def test_limit_does_not_exist_when_sides_differ(client, expression, value, left, right):
    r = client.post("/api/py/calculus/limit", json={"expression": expression, "value": value})
    assert r.status_code == 200
    body = r.json()
    assert body["exists"] is False
    assert body["result"] == "does not exist"
    assert body["result_latex"] == r"\text{does not exist}"
    assert _parse(body["left_limit"]) == _parse(left)
    assert _parse(body["right_limit"]) == _parse(right)
    assert any("one-sided limits differ" in step for step in body["steps"])
    assert "does not exist" in body["steps"][-1]


@pytest.mark.parametrize("expression,value", [("sin(1/x)", "0"), ("sin(x)", "oo")])
def test_limit_does_not_exist_when_oscillating(client, expression, value):
    body = client.post("/api/py/calculus/limit", json={"expression": expression, "value": value}).json()
    assert body["exists"] is False
    assert body["result"] == "does not exist"


# ── /calculus/limit: bad input ────────────────────────────────────────────────

def test_limit_unparseable_expression(client):
    r = client.post("/api/py/calculus/limit", json={"expression": "x +* 2", "value": "0"})
    assert r.status_code == 422
    assert "Could not parse expression" in r.json()["detail"]


def test_limit_unparseable_value(client):
    r = client.post("/api/py/calculus/limit", json={"expression": "x", "value": "1 +"})
    assert r.status_code == 422
    assert "approaching value" in r.json()["detail"]


def test_limit_requires_value(client):
    assert client.post("/api/py/calculus/limit", json={"expression": "x"}).status_code == 422
