"""
core/calculus.py
Compute derivatives symbolically using SymPy with detailed LaTeX derivations.
"""

import sympy as sp

from core.safe_parse import safe_parse

# Canonical symbol for Calculus-1 (x)
x = sp.Symbol("x")

def _ensure_parens(e: sp.Expr, allow_pow: bool = True) -> str:
    """LaTeX for e, wrapped in parentheses unless it is a single atom."""
    tex = sp.latex(e)
    if not allow_pow and (e.is_Pow or e.func == sp.exp):
        return rf"\left({tex}\right)"
    if e.is_Atom or e.is_Function or (e.is_Pow and e.exp.is_positive):
        return tex
    return rf"\left({tex}\right)"


def _product_rule_steps(funcs: sp.Expr) -> list[str]:
    """Product Rule walkthrough: split into u (first factor) and v (the rest)."""
    factors = [f for f in funcs.args if f.has(x)]
    const = sp.Mul(*[f for f in funcs.args if not f.has(x)])
    u = factors[0]
    v = sp.Mul(*factors[1:]) * const
    du, dv = sp.diff(u, x), sp.diff(v, x)
    raw = du * v + u * dv
    steps = [
        r"\text{Applying the Product Rule: } \frac{d}{dx}[u \cdot v] = u' \cdot v + u \cdot v'",
        rf"\text{{Let }} u = {sp.latex(u)} \quad \text{{and}} \quad v = {sp.latex(v)}",
        rf"u' = {sp.latex(du)} \quad \text{{and}} \quad v' = {sp.latex(dv)}",
        rf"u' v + u v' = {_ensure_parens(du)} \cdot {_ensure_parens(v)} + {_ensure_parens(u)} \cdot {_ensure_parens(dv)}",
    ]
    if len(factors) > 2:
        steps.insert(
            3,
            r"\text{(}v \text{ is itself a product, so } v' \text{ uses the Product Rule again.)}",
        )
    steps.append(rf"= {sp.latex(raw)}")
    simplified = sp.factor(raw)
    if simplified != raw and len(str(simplified)) < len(str(raw)):
        steps.append(rf"\text{{Simplifying: }} = {sp.latex(simplified)}")
    return steps


def _quotient_rule_steps(u: sp.Expr, v: sp.Expr) -> list[str]:
    """Quotient Rule walkthrough for u / v."""
    du, dv = sp.diff(u, x), sp.diff(v, x)
    numer = sp.expand(du * v - u * dv)
    steps = [
        r"\text{Applying the Quotient Rule: } \frac{d}{dx}\left[\frac{u}{v}\right] = \frac{u' \cdot v - u \cdot v'}{v^{2}}",
        rf"\text{{Let }} u = {sp.latex(u)} \quad \text{{and}} \quad v = {sp.latex(v)}",
        rf"u' = {sp.latex(du)} \quad \text{{and}} \quad v' = {sp.latex(dv)}",
        rf"\frac{{u' v - u v'}}{{v^{{2}}}} = \frac{{{_ensure_parens(du)} \cdot {_ensure_parens(v)} - {_ensure_parens(u)} \cdot {_ensure_parens(dv)}}}{{{_ensure_parens(v, allow_pow=False)}^{{2}}}}",
        rf"= \frac{{{sp.latex(numer)}}}{{{sp.latex(v**2)}}}",
    ]
    quotient = numer / v**2
    simplified = sp.factor(sp.cancel(quotient))
    if simplified != quotient and len(str(simplified)) < len(str(quotient)):
        steps.append(rf"\text{{Simplifying: }} = {sp.latex(simplified)}")
    return steps


def _build_steps(expr_str: str, expr: sp.Expr, result: sp.Expr) -> list[str]:
    """Produce a formal mathematical derivation with LaTeX formatting."""
    steps: list[str] = []

    # Initial statement
    steps.append(
        rf"\text{{Goal: Find the derivative of }} f(x) = {sp.latex(expr)} \text{{ with respect to }} x."
    )

    # Specific handling for a^x (as requested in the user's image)
    if expr.is_Pow and not expr.base.has(x) and expr.exp == x:
        a = expr.base
        steps.append(
            rf"\text{{Using the identity: }} {sp.latex(expr)} = e^{{x \ln({sp.latex(a)})}}"
        )
        steps.append(
            rf"\frac{{d}}{{dx}}({sp.latex(expr)}) = \frac{{d}}{{dx}}(e^{{x \ln({sp.latex(a)})}})"
        )
        steps.append(
            rf"= \ln({sp.latex(a)}) \cdot e^{{x \ln({sp.latex(a)})}}"
        )
        steps.append(
            rf"= {sp.latex(result)}"
        )
        return steps

    # General Step-by-Step Logic
    if expr.is_Add:
        steps.append(
            r"\text{Applying the Sum Rule: } \frac{d}{dx}[u + v] = \frac{du}{dx} + \frac{dv}{dx}"
        )
        derivatives = [sp.diff(arg, x) for arg in expr.args]
        derivation = " + ".join([sp.latex(d) for d in derivatives])
        steps.append(rf"\frac{{d}}{{dx}}({sp.latex(expr)}) = {derivation}")
    
    elif expr.is_Mul:
        consts, funcs = expr.as_coeff_Mul()
        if consts != 1:
            steps.append(
                rf"\text{{Constant Multiple Rule: }} \frac{{d}}{{dx}}[c \cdot u] = c \cdot \frac{{du}}{{dx}}"
            )
            steps.append(
                rf"\frac{{d}}{{dx}}({sp.latex(expr)}) = {sp.latex(consts)} \cdot \frac{{d}}{{dx}}\left({sp.latex(funcs)}\right)"
            )
        numer, denom = funcs.as_numer_denom()
        if denom.has(x) and numer.has(x):
            steps.extend(_quotient_rule_steps(numer, denom))
        elif funcs.is_Mul and sum(1 for f in funcs.args if f.has(x)) >= 2:
            steps.extend(_product_rule_steps(funcs))
        if consts != 1:
            inner = sp.diff(funcs, x)
            steps.append(
                rf"\text{{Multiplying back by }} {sp.latex(consts)}: \quad {sp.latex(consts)} \cdot {_ensure_parens(inner)} = {sp.latex(sp.expand(consts * inner))}"
            )

    elif expr.is_Pow:
        base, exp = expr.as_base_exp()
        if base == x and exp.is_number:
            steps.append(
                rf"\text{{Applying the Power Rule: }} \frac{{d}}{{dx}}[x^n] = n \cdot x^{{n-1}}"
            )
            steps.append(
                rf"\frac{{d}}{{dx}}({sp.latex(expr)}) = {sp.latex(exp)} \cdot x^{{{sp.latex(exp-1)}}}"
            )
        elif base.has(x) and exp.is_number:
            steps.append(
                r"\text{Applying the Chain Rule: } \frac{d}{dx}[u^n] = n \cdot u^{n-1} \cdot \frac{du}{dx}"
            )
            inner_diff = sp.diff(base, x)
            steps.append(
                rf"\frac{{d}}{{dx}}({sp.latex(expr)}) = {sp.latex(exp)} \cdot ({sp.latex(base)})^{{{sp.latex(exp-1)}}} \cdot \frac{{d}}{{dx}}({sp.latex(base)})"
            )
            steps.append(
                rf"= {sp.latex(exp)} \cdot ({sp.latex(base)})^{{{sp.latex(exp-1)}}} \cdot ({sp.latex(inner_diff)})"
            )

    elif expr.has(sp.sin, sp.cos, sp.tan):
        steps.append(r"\text{Using trigonometric differentiation identities...}")

    # Final result banner (always included)
    steps.append(
        rf"\therefore \frac{{d}}{{dx}}({sp.latex(expr)}) = {sp.latex(result)}"
    )
    
    return steps

def compute_diff(expr_str: str) -> dict:
    """
    Parse expression, compute its derivative, and return result + LaTeX steps.
    """
    try:
        expr_str = expr_str.replace("∞", "oo")
        expr = safe_parse(expr_str, {"x": x})
    except ValueError as exc:
        raise ValueError(
            f"Could not parse expression: {exc} "
            "Use Python-style math, e.g.  x**2 + 3*x + 5,  sin(x),  a**x"
        )

    try:
        # Compute derivative with respect to x
        result = sp.diff(expr, x)
    except Exception as exc:
        raise ValueError(f"SymPy could not compute the derivative: {exc}")

    return {
        "input":        expr_str,
        "input_latex":  sp.latex(expr),
        "result":       str(result),
        "result_latex": sp.latex(result),
        "steps":        _build_steps(expr_str, expr, result),
    }

_MAX_LHOPITAL = 5


def _indeterminate_kind(num_lim: sp.Expr, den_lim: sp.Expr) -> str | None:
    """Return '0/0' or 'inf/inf' when the quotient is an indeterminate form."""
    if num_lim == 0 and den_lim == 0:
        return "0/0"
    infinities = (sp.oo, -sp.oo, sp.zoo)
    if num_lim in infinities and den_lim in infinities:
        return "inf/inf"
    return None


def _lhopital_steps(expr: sp.Expr, value: sp.Expr) -> list[str]:
    """
    If expr is a quotient f/g giving 0/0 or ∞/∞ at `value`, walk through
    L'Hôpital's Rule (repeating it if the form stays indeterminate).
    Returns [] when the rule does not apply.
    """
    num, den = expr.as_numer_denom()
    if not den.has(x):
        return []
    v = sp.latex(value)
    lim = rf"\lim_{{x \to {v}}}"
    steps: list[str] = []
    try:
        for i in range(_MAX_LHOPITAL + 1):
            num_lim, den_lim = sp.limit(num, x, value), sp.limit(den, x, value)
            kind = _indeterminate_kind(num_lim, den_lim)
            if kind is None:
                if i == 0:
                    return []
                shown = sp.latex(num) if den == 1 else rf"\frac{{{sp.latex(num)}}}{{{sp.latex(den)}}}"
                steps.append(
                    rf"\text{{The form is no longer indeterminate: numerator}} \to {sp.latex(num_lim)}, "
                    rf"\text{{ denominator}} \to {sp.latex(den_lim)}"
                )
                steps.append(rf"{lim} {shown} = {sp.latex(sp.limit(num / den, x, value))}")
                return steps
            if i == _MAX_LHOPITAL:
                return []  # give up rather than show an endless chain
            form = r"\frac{0}{0}" if kind == "0/0" else r"\frac{\infty}{\infty}"
            if i == 0:
                steps.append(
                    rf"\text{{Write }} f(x) = \frac{{g(x)}}{{h(x)}} \text{{ with }} g(x) = {sp.latex(num)}, \; h(x) = {sp.latex(den)}"
                )
                steps.append(
                    rf"{lim} g(x) = {sp.latex(num_lim)}, \quad {lim} h(x) = {sp.latex(den_lim)} "
                    rf"\;\Rightarrow\; \text{{indeterminate form }} {form}"
                )
                steps.append(
                    r"\text{Applying L'H\^{o}pital's Rule: } \lim \frac{g(x)}{h(x)} = \lim \frac{g'(x)}{h'(x)}"
                )
            else:
                steps.append(
                    rf"\text{{Still the indeterminate form }} {form} \text{{, so apply L'H\^{{o}}pital's Rule again.}}"
                )
            dnum, dden = sp.diff(num, x), sp.diff(den, x)
            primes = "'" * (i + 1) if i < 3 else rf"^{{({i + 1})}}"
            steps.append(
                rf"g{primes}(x) = {sp.latex(dnum)}, \quad h{primes}(x) = {sp.latex(dden)}"
            )
            steps.append(rf"{lim} \frac{{{sp.latex(dnum)}}}{{{sp.latex(dden)}}}")
            num, den = sp.fraction(sp.cancel(dnum / dden)) if (dnum / dden).is_rational_function(x) else (dnum, dden)
    except Exception:
        return []
    return []


DNE_TEXT = "does not exist"
DNE_LATEX = r"\text{does not exist}"


def _limit_exists(value: sp.Expr) -> bool:
    """A computed limit 'exists' (possibly as ±oo) unless it is undefined or oscillates."""
    return not (value is sp.nan or value is sp.zoo or isinstance(value, sp.AccumBounds))


def _build_limit_steps(
    expr: sp.Expr,
    value: sp.Expr,
    result: sp.Expr | None,
    left: sp.Expr | None = None,
    right: sp.Expr | None = None,
) -> list[str]:
    """Produce a formal mathematical explanation for the limit process.

    ``result`` is None when the limit does not exist.
    ``left``/``right`` are the one-sided limits (only for finite targets).
    """
    steps: list[str] = []
    v = sp.latex(value)
    f = sp.latex(expr)

    steps.append(
        rf"\text{{Goal: Evaluate the limit: }} \lim_{{x \to {v}}} {f}"
    )

    if value.is_finite:
        try:
            # Check if direct substitution works
            sub_val = expr.subs(x, value)
            if sub_val.is_finite and result is not None and sub_val == result:
                steps.append(
                    rf"\text{{Step 1: Direct substitution. Replacing }} x \text{{ with }} {v}."
                )
                steps.append(
                    rf"\lim_{{x \to {v}}} {f} = {sp.latex(sub_val)}"
                )
            else:
                steps.append(
                    r"\text{Note: Direct substitution does not give the limit (indeterminate, undefined, or discontinuous).}"
                )
        except Exception:
            pass

    # L'Hopital's Rule walk-through, only when the two-sided limit exists
    # (its own sub-limits are one-sided and would mislead otherwise).
    lhopital = _lhopital_steps(expr, value) if result is not None else []
    steps.extend(lhopital)

    if left is not None and right is not None:
        steps.append(
            r"\text{A two-sided limit exists only if both one-sided limits exist and are equal.}"
        )
        steps.append(rf"\text{{Left-hand limit: }} \lim_{{x \to {v}^-}} {f} = {sp.latex(left)}")
        steps.append(rf"\text{{Right-hand limit: }} \lim_{{x \to {v}^+}} {f} = {sp.latex(right)}")
        if result is None:
            if left != right:
                steps.append(
                    r"\text{The one-sided limits differ, so the two-sided limit does not exist.}"
                )
            else:
                steps.append(
                    r"\text{The function does not approach a single value (it oscillates or is undefined).}"
                )
        else:
            steps.append(r"\text{Both one-sided limits agree.}")
    else:
        if not lhopital:
            steps.append(
                r"\text{Analyzing the behavior of the function as } x \text{ approaches } " + v + r"\text{...}"
            )
        if result is None:
            steps.append(
                r"\text{The function does not approach a single value (it oscillates or is undefined).}"
            )

    # Final result
    if result is None:
        steps.append(rf"\therefore \lim_{{x \to {v}}} {f} \text{{ does not exist.}}")
    else:
        steps.append(rf"\therefore \lim_{{x \to {v}}} {f} = {sp.latex(result)}")

    return steps


def compute_limit(expr_str: str, value_str: str) -> dict:
    """
    Parse expression and value, compute the (two-sided) limit, and return result + steps.

    For a finite target both one-sided limits are computed; if they differ (or
    either fails to exist) the limit is reported as "does not exist".
    """
    try:
        expr_str = expr_str.replace("∞", "oo")
        expr = safe_parse(expr_str, {"x": x})
    except ValueError as exc:
        raise ValueError(f"Could not parse expression: {exc}")

    try:
        # Handle 'oo', '-oo', 'inf' or numbers
        value_str = value_str.replace("∞", "oo")
        target_value = safe_parse(value_str, {})
    except ValueError as exc:
        raise ValueError(f"Could not parse approaching value: {exc}")
    if target_value.free_symbols:
        raise ValueError("The approaching value must be a number, oo or -oo.")

    left = right = None
    try:
        if target_value.is_finite:
            left = sp.limit(expr, x, target_value, dir="-")
            right = sp.limit(expr, x, target_value, dir="+")
            exists = _limit_exists(left) and _limit_exists(right) and left == right
            result = left if exists else None
        else:
            # x -> ±oo can only be approached from one side.
            raw = sp.limit(expr, x, target_value)
            result = raw if _limit_exists(raw) else None
    except Exception as exc:
        raise ValueError(f"SymPy could not compute the limit: {exc}")

    response = {
        "input":        expr_str,
        "input_latex":  sp.latex(expr),
        "target_value": value_str,
        "exists":       result is not None,
        "result":       DNE_TEXT if result is None else str(result),
        "result_latex": DNE_LATEX if result is None else sp.latex(result),
        "steps":        _build_limit_steps(expr, target_value, result, left, right),
    }
    if left is not None and right is not None:
        response.update(
            left_limit=str(left),
            left_limit_latex=sp.latex(left),
            right_limit=str(right),
            right_limit_latex=sp.latex(right),
        )
    return response
