import pytest
import sympy as sp

from core.safe_parse import MAX_EXPR_LENGTH, safe_parse

x = sp.Symbol("x")
t = sp.Symbol("t", positive=True)


@pytest.mark.parametrize("text, expected", [
    ("x**2 + 3*x + 5", x**2 + 3*x + 5),
    ("x^2", x**2),
    ("sin(x)*cos(x)", sp.sin(x) * sp.cos(x)),
    ("ln(x)", sp.log(x)),
    ("exp(-3*x)", sp.exp(-3 * x)),
    ("sqrt(x) + pi + E", sp.sqrt(x) + sp.pi + sp.E),
    ("a**x", sp.Symbol("a") ** x),
    ("1/x", 1 / x),
    ("2.5*x", sp.Float(2.5) * x),
    ("oo", sp.oo),
    ("-oo", -sp.oo),
    ("∞", sp.oo),
    ("inf", sp.oo),
    ("abs(x)", sp.Abs(x)),
])
def test_valid_expressions(text, expected):
    assert safe_parse(text, {"x": x}) == expected


def test_caller_symbols_keep_assumptions():
    expr = safe_parse("t**2", {"t": t})
    assert expr.free_symbols == {t}


@pytest.mark.parametrize("text", [
    "__import__('os').system('echo pwned')",
    "x.__class__",
    "x.func",
    "(1).__class__.__bases__",
    "Symbol('x')",
    "Integer(5)",
    "eval('1')",
    "exec('1')",
    "open('/etc/passwd')",
    "lambda: 1",
    "[x for x in ()]",
    "x[0]",
    "{1: 2}",
    "'abc'",
    "x if x else x",
    "x = 1",
    "x; y",
    "foo(x)",
    "f(x)",
    "sympify('1')",
    "N(x)",
    "0x10",
    "1j",
    "1_000",
    "x @ x",
    "x == 1",
    "lam",
    "_",
    "getattr(x, 'y')",
    "sin.__globals__",
    "",
    "   ",
    "x" * (MAX_EXPR_LENGTH + 1),
    "(x",
    "5!",
])
def test_rejected_expressions(text):
    with pytest.raises(ValueError):
        safe_parse(text, {"x": x})
