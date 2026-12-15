"""
core/integrals.py
Indefinite and definite integrals with step-by-step LaTeX explanations.
"""

import sympy as sp

from core.user_input import parse_user_math as parse_math

x = sp.Symbol("x")


def _term_rule(term: sp.Expr) -> str | None:
    """Name the basic rule that integrates a single term, if it is a standard form."""
    coeff, rest = term.as_coeff_Mul()
    if not rest.has(x):
        return r"\int c\,dx = cx"
    if rest == x:
        return r"\int x\,dx = \tfrac{x^2}{2}"
    if rest.is_Pow and rest.base == x and not rest.exp.has(x):
        if rest.exp == -1:
            return r"\int \tfrac{1}{x}\,dx = \ln|x|"
        return r"\int x^n\,dx = \frac{x^{n+1}}{n+1}\ (n \neq -1)"
    if rest.func == sp.exp:
        return r"\int e^{ax}\,dx = \tfrac{1}{a} e^{ax}"
    if rest.func == sp.sin:
        return r"\int \sin(ax)\,dx = -\tfrac{1}{a}\cos(ax)"
    if rest.func == sp.cos:
        return r"\int \cos(ax)\,dx = \tfrac{1}{a}\sin(ax)"
    if rest.is_Mul:
        return r"\text{Integration by parts: } \int u\,dv = uv - \int v\,du"
    return None


def compute_integral(expr_str: str, lower: str | None = None, upper: str | None = None) -> dict:
    expr = parse_math(expr_str, {"x": x})
    definite = bool(lower and lower.strip()) and bool(upper and upper.strip())
    a = parse_math(lower, {"x": x}) if definite else None
    b = parse_math(upper, {"x": x}) if definite else None

    try:
        antideriv = sp.integrate(expr, x)
    except Exception as exc:
        raise ValueError(f"SymPy could not integrate this: {exc}")
    if antideriv.has(sp.Integral):
        raise ValueError("No closed-form antiderivative found for this expression.")

    steps: list[str] = []
    e_tex = sp.latex(expr)
    if definite:
        steps.append(rf"\text{{Goal: evaluate }} \int_{{{sp.latex(a)}}}^{{{sp.latex(b)}}} {e_tex}\,dx")
    else:
        steps.append(rf"\text{{Goal: find }} \int {e_tex}\,dx")

    terms = sp.Add.make_args(sp.expand(expr)) if expr.is_Add or sp.expand(expr).is_Add else (expr,)
    if len(terms) > 1:
        steps.append(r"\text{Sum rule: } \int (f+g)\,dx = \int f\,dx + \int g\,dx")
        pieces = " + ".join(rf"\int {sp.latex(t)}\,dx" for t in terms)
        steps.append(rf"\int {e_tex}\,dx = {pieces}")
    seen: set[str] = set()
    for term in terms:
        rule = _term_rule(term)
        if rule and rule not in seen:
            seen.add(rule)
            steps.append(rf"\text{{Rule: }} {rule}")
    if len(terms) > 1:
        each = " + ".join(rf"\left({sp.latex(sp.integrate(t, x))}\right)" for t in terms)
        steps.append(rf"= {each}")

    steps.append(rf"\int {e_tex}\,dx = {sp.latex(antideriv)} + C")

    result = antideriv
    if definite:
        try:
            Fb = sp.simplify(antideriv.subs(x, b)) if b.is_finite else sp.limit(antideriv, x, b)
            Fa = sp.simplify(antideriv.subs(x, a)) if a.is_finite else sp.limit(antideriv, x, a)
            result = sp.simplify(Fb - Fa)
            if result.has(sp.nan) or result.has(sp.zoo):
                raise ValueError
        except Exception:
            result = sp.integrate(expr, (x, a, b))
            Fb = Fa = None
        steps.append(r"\text{Fundamental theorem of calculus: } \int_a^b f\,dx = F(b) - F(a)")
        if Fb is not None:
            steps.append(rf"= \left[{sp.latex(antideriv)}\right]_{{{sp.latex(a)}}}^{{{sp.latex(b)}}} = {sp.latex(Fb)} - \left({sp.latex(Fa)}\right)")
        steps.append(rf"\therefore \int_{{{sp.latex(a)}}}^{{{sp.latex(b)}}} {e_tex}\,dx = {sp.latex(result)}")

    numeric = None
    if definite and result.is_number and result.is_finite:
        numeric = f"{float(sp.N(result)):.6g}"

    return {
        "input": str(expr),
        "input_latex": e_tex,
        "definite": definite,
        "result": str(result),
        "result_latex": sp.latex(result) + ("" if definite else " + C"),
        "numeric": numeric,
        "steps": steps,
    }
