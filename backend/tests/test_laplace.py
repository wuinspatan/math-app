import pytest
import sympy as sp

s = sp.Symbol("s")


@pytest.mark.parametrize(
    "expression,expected",
    [
        ("1", 1 / s),
        ("t**2", 2 / s**3),
        ("exp(-3*t)", 1 / (s + 3)),
        ("sin(2*t)", 2 / (s**2 + 4)),
        ("cos(2*t)", s / (s**2 + 4)),
    ],
)
def test_known_transforms(client, expression, expected):
    r = client.post("/api/py/laplace", json={"expression": expression})
    assert r.status_code == 200
    body = r.json()
    got = sp.sympify(body["result"], locals={"s": s})
    assert sp.simplify(got - expected) == 0
    assert body["steps"][0].startswith(r"\text{Goal")
    assert body["result_latex"]
    assert body["transform_table"]


def test_unparseable_expression(client):
    r = client.post("/api/py/laplace", json={"expression": "t**"})
    assert r.status_code == 422
    assert "Could not parse" in r.json()["detail"]
