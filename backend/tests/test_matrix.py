import pytest

A = [[1, 2], [3, 4]]
B = [[5, 6], [7, 8]]


def test_add(client):
    r = client.post("/api/py/matrix/add", json={"a": A, "b": B})
    assert r.status_code == 200
    assert r.json() == {"result": [[6, 8], [10, 12]]}


def test_subtract(client):
    r = client.post("/api/py/matrix/subtract", json={"a": A, "b": B})
    assert r.status_code == 200
    assert r.json() == {"result": [[-4, -4], [-4, -4]]}


def test_multiply_square(client):
    r = client.post("/api/py/matrix/multiply", json={"a": A, "b": B})
    assert r.status_code == 200
    assert r.json() == {"result": [[19, 22], [43, 50]]}


def test_multiply_non_square(client):
    # (2x3) @ (3x1) -> (2x1)
    r = client.post("/api/py/matrix/multiply", json={"a": [[1, 2, 3], [4, 5, 6]], "b": [[1], [0], [-1]]})
    assert r.status_code == 200
    assert r.json() == {"result": [[-2], [-2]]}


def test_floats(client):
    r = client.post("/api/py/matrix/add", json={"a": [[0.5]], "b": [[0.25]]})
    assert r.json() == {"result": [[0.75]]}


@pytest.mark.parametrize("op", ["add", "subtract"])
def test_size_mismatch(client, op):
    r = client.post(f"/api/py/matrix/{op}", json={"a": A, "b": [[1, 2, 3], [4, 5, 6]]})
    assert r.status_code == 422
    assert "same dimensions" in r.json()["detail"]


def test_multiply_dimension_mismatch(client):
    r = client.post("/api/py/matrix/multiply", json={"a": A, "b": [[1, 2]]})
    assert r.status_code == 422
    assert "Cannot multiply" in r.json()["detail"]


def test_rejects_non_numeric(client):
    r = client.post("/api/py/matrix/add", json={"a": [["x"]], "b": [[1]]})
    assert r.status_code == 422
