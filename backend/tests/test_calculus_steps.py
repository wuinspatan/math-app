"""
Checks for the step-by-step explanations in core/calculus.py.
Run from backend/:  python -m pytest tests
"""

import sympy as sp

from core.calculus import compute_diff, compute_limit, x


def _joined(steps: list[str]) -> str:
    return "\n".join(steps)


def test_product_rule_steps():
    out = compute_diff("x*sin(x)")
    text = _joined(out["steps"])
    assert "Product Rule" in text
    assert r"u = x" in text
    assert sp.simplify(sp.sympify(out["result"]) - (sp.sin(x) + x * sp.cos(x))) == 0


def test_product_rule_with_constant():
    text = _joined(compute_diff("3*x**2*exp(x)")["steps"])
    assert "Constant Multiple Rule" in text
    assert "Product Rule" in text
    assert "Multiplying back by" in text


def test_quotient_rule_steps():
    out = compute_diff("sin(x)/x")
    text = _joined(out["steps"])
    assert "Quotient Rule" in text
    assert "Product Rule" not in text
    assert r"v = x" in text


def test_quotient_denominator_power_is_parenthesised():
    text = _joined(compute_diff("sin(x)/x**2")["steps"])
    assert r"\left(x^{2}\right)^{2}" in text


def test_lhopital_zero_over_zero():
    out = compute_limit("sin(x)/x", "0")
    text = _joined(out["steps"])
    assert out["result"] == "1"
    assert "L'H" in text
    assert r"\frac{0}{0}" in text


def test_lhopital_repeated():
    text = _joined(compute_limit("(1-cos(x))/x**2", "0")["steps"])
    assert "again" in text
    assert "g''(x)" in text


def test_lhopital_infinity_over_infinity():
    out = compute_limit("x**2/exp(x)", "oo")
    assert out["result"] == "0"
    assert r"\frac{\infty}{\infty}" in _joined(out["steps"])


def test_no_lhopital_when_not_indeterminate():
    assert "L'H" not in _joined(compute_limit("x**2", "2")["steps"])
    assert "L'H" not in _joined(compute_limit("1/x", "0")["steps"])
