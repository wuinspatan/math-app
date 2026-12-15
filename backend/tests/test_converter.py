import pytest


@pytest.mark.parametrize(
    "value,from_base",
    [("255", "decimal"), ("11111111", "binary"), ("377", "octal"), ("FF", "hex"), ("ff", "hex")],
)
def test_convert_255_from_every_base(client, value, from_base):
    r = client.post("/api/py/convert", json={"value": value, "from_base": from_base})
    assert r.status_code == 200
    assert r.json() == {"decimal": "255", "binary": "11111111", "octal": "377", "hex": "FF"}


def test_convert_zero(client):
    r = client.post("/api/py/convert", json={"value": "0", "from_base": "decimal"})
    assert r.json() == {"decimal": "0", "binary": "0", "octal": "0", "hex": "0"}


def test_convert_strips_whitespace(client):
    r = client.post("/api/py/convert", json={"value": "  10  ", "from_base": "decimal"})
    assert r.status_code == 200
    assert r.json()["binary"] == "1010"


@pytest.mark.parametrize("value,from_base", [("102", "binary"), ("8", "octal"), ("G", "hex"), ("abc", "decimal")])
def test_convert_rejects_invalid_digits(client, value, from_base):
    r = client.post("/api/py/convert", json={"value": value, "from_base": from_base})
    assert r.status_code == 422
    assert "is not a valid" in r.json()["detail"]


def test_convert_rejects_unknown_base(client):
    r = client.post("/api/py/convert", json={"value": "1", "from_base": "base3"})
    assert r.status_code == 422


def test_convert_requires_fields(client):
    assert client.post("/api/py/convert", json={"value": "1"}).status_code == 422
