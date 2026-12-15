"""
core/algebra.py
Equation solver: solves f(x) = g(x) for x with explanatory steps.
"""

import sympy as sp

from core.user_input import parse_user_math as parse_math

x = sp.Symbol("x")


def solve_equation(equation: str) -> dict:
    eq = (equation or "").strip()
    if eq.count("=") > 1:
        raise ValueError("Use a single '=' sign, e.g.  x^2 - 4 = 0.")
    if "=" in eq:
        lhs_s, rhs_s = eq.split("=")
    else:
        lhs_s, rhs_s = eq, "0"
    lhs = parse_math(lhs_s, {"x": x})
    rhs = parse_math(rhs_s, {"x": x})
    f = sp.simplify(lhs - rhs)
    if not f.has(x):
        raise ValueError("The equation must contain x.")

    steps = [
        rf"\text{{Goal: solve }} {sp.latex(lhs)} = {sp.latex(rhs)} \text{{ for }} x",
        rf"\text{{Move everything to one side: }} {sp.latex(f)} = 0",
    ]
    try:
        poly = sp.Poly(f, x)
    except sp.PolynomialError:
        poly = None

    if poly is not None and poly.degree() == 2:
        a, b, c = poly.all_coeffs()
        disc = sp.simplify(b**2 - 4 * a * c)
        steps.append(rf"\text{{Quadratic with }} a={sp.latex(a)},\ b={sp.latex(b)},\ c={sp.latex(c)}")
        steps.append(rf"\Delta = b^2 - 4ac = {sp.latex(disc)}")
        steps.append(r"x = \frac{-b \pm \sqrt{\Delta}}{2a}")
    elif poly is not None and poly.degree() == 1:
        a, b = poly.all_coeffs()
        steps.append(rf"\text{{Linear: }} x = -\frac{{b}}{{a}} = -\frac{{{sp.latex(b)}}}{{{sp.latex(a)}}}")
    else:
        factored = sp.factor(f)
        if factored != f:
            steps.append(rf"\text{{Factor: }} {sp.latex(factored)} = 0")

    try:
        sols = sp.solve(sp.Eq(f, 0), x)
    except Exception as exc:
        raise ValueError(f"SymPy could not solve this equation: {exc}")
    if not sols:
        steps.append(r"\text{No solutions found.}")
    else:
        steps.append(r"\therefore " + r",\quad ".join(rf"x = {sp.latex(s)}" for s in sols))

    def approx(s):
        try:
            v = complex(sp.N(s))
            if abs(v.imag) < 1e-12:
                return f"{v.real:.6g}"
            return f"{v.real:.6g} {'+' if v.imag >= 0 else '-'} {abs(v.imag):.6g}i"
        except Exception:
            return None

    return {
        "input": eq,
        "equation_latex": rf"{sp.latex(lhs)} = {sp.latex(rhs)}",
        "solutions": [str(s) for s in sols],
        "solutions_latex": [sp.latex(s) for s in sols],
        "numeric": [approx(s) for s in sols],
        "steps": steps,
    }
