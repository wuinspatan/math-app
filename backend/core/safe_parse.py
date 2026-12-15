"""
core/safe_parse.py
Parse untrusted math expressions without handing them to Python's eval.

sympy.sympify() (and parse_expr with default settings) end in eval() with
SymPy's whole namespace and Python builtins in scope, so input such as
"__import__('os').system('...')" runs arbitrary code. This module:

  1. caps the input length,
  2. tokenizes the input and rejects anything that is not a number, an
     operator, brackets, or an allowlisted name (no attribute access, no
     indexing, no strings, no keywords, no dunders, no unknown functions),
  3. evaluates the result of parse_expr's transformations against a
     namespace that holds only the allowlisted SymPy objects and has no
     builtins.

Step 2 is what makes this safe; step 3 is defence in depth.
"""

from __future__ import annotations

import io
import keyword
import re
import tokenize

import sympy as sp
from sympy.parsing.sympy_parser import (
    auto_number,
    auto_symbol,
    convert_xor,
    parse_expr,
    repeated_decimals,
)

MAX_EXPR_LENGTH = 300

# Functions a user may call, by name.
ALLOWED_FUNCTIONS: dict[str, object] = {
    "sin": sp.sin, "cos": sp.cos, "tan": sp.tan,
    "sec": sp.sec, "csc": sp.csc, "cot": sp.cot,
    "asin": sp.asin, "acos": sp.acos, "atan": sp.atan,
    "sinh": sp.sinh, "cosh": sp.cosh, "tanh": sp.tanh,
    "exp": sp.exp, "log": sp.log, "ln": sp.log,
    "sqrt": sp.sqrt, "abs": sp.Abs, "Abs": sp.Abs,
    "Heaviside": sp.Heaviside, "DiracDelta": sp.DiracDelta,
}

# Named constants a user may write.
ALLOWED_CONSTANTS: dict[str, object] = {
    "pi": sp.pi, "E": sp.E,
    "oo": sp.oo, "inf": sp.oo, "infinity": sp.oo,
}

# Names the parse_expr transformations themselves emit (auto_number,
# auto_symbol, repeated_decimals). These are never
# accepted from user input: the token check below only lets user-written
# names through if they are functions, constants, symbols, or one letter.
_TRANSFORM_NAMES: dict[str, object] = {
    "Integer": sp.Integer,
    "Float": sp.Float,
    "Rational": sp.Rational,
    "Symbol": sp.Symbol,
}

_TRANSFORMATIONS = (
    auto_symbol,
    repeated_decimals,
    auto_number,
    convert_xor,  # keep "^" meaning power, as sympify did
)

_ALLOWED_OPS = {
    "+", "-", "*", "/", "**", "^", "(", ")", ",",
}

_SINGLE_LETTER = re.compile(r"^[A-Za-z]$")


def _check_tokens(expr_str: str, symbols: dict[str, sp.Symbol]) -> None:
    """Raise ValueError unless every token is on the allowlist."""
    try:
        tokens = list(tokenize.generate_tokens(io.StringIO(expr_str).readline))
    except (tokenize.TokenError, IndentationError, SyntaxError):
        raise ValueError("Unbalanced brackets or invalid characters.")

    for i, tok in enumerate(tokens):
        ttype, text = tok.type, tok.string

        if ttype in (tokenize.NEWLINE, tokenize.NL, tokenize.ENDMARKER,
                     tokenize.INDENT, tokenize.DEDENT):
            continue

        if ttype == tokenize.NUMBER:
            # Plain decimal numbers only: no 0x.., 1j, 1_000 etc.
            if not re.fullmatch(r"\d+(\.\d*)?([eE][+-]?\d+)?|\.\d+([eE][+-]?\d+)?", text):
                raise ValueError(f"Unsupported number: '{text}'.")

        elif ttype == tokenize.NAME:
            if keyword.iskeyword(text) or text.startswith("_"):
                raise ValueError(f"'{text}' is not allowed.")
            nxt = next(
                (t for t in tokens[i + 1:]
                 if t.type not in (tokenize.NL, tokenize.NEWLINE)),
                None,
            )
            called = nxt is not None and nxt.string == "("
            if called:
                if text not in ALLOWED_FUNCTIONS:
                    raise ValueError(f"Unknown function: '{text}'.")
            elif not (
                text in ALLOWED_CONSTANTS
                or text in symbols
                or _SINGLE_LETTER.match(text)
            ):
                raise ValueError(f"Unknown name: '{text}'.")

        elif ttype == tokenize.OP:
            # "." outside a number is attribute access, so it is not listed.
            if text not in _ALLOWED_OPS:
                raise ValueError(f"'{text}' is not allowed.")

        else:
            raise ValueError(f"'{text}' is not allowed.")


def safe_parse(expr_str: str, symbols: dict[str, sp.Symbol]) -> sp.Expr:
    """
    Parse a user-supplied expression into a SymPy object.

    `symbols` maps the variable names the caller cares about (e.g. {"x": x})
    to the Symbol objects it uses, so assumptions such as positive=True on t
    are kept. Any other single-letter name becomes a plain Symbol.
    Raises ValueError on anything outside the allowlist.
    """
    if not isinstance(expr_str, str):
        raise ValueError("Expression must be a string.")
    expr_str = expr_str.replace("∞", "oo").strip()
    if not expr_str:
        raise ValueError("Expression is empty.")
    if len(expr_str) > MAX_EXPR_LENGTH:
        raise ValueError(
            f"Expression is too long (max {MAX_EXPR_LENGTH} characters)."
        )

    _check_tokens(expr_str, symbols)

    global_dict: dict[str, object] = {"__builtins__": {}}
    global_dict.update(_TRANSFORM_NAMES)
    global_dict.update(ALLOWED_FUNCTIONS)
    global_dict.update(ALLOWED_CONSTANTS)
    local_dict: dict[str, object] = dict(symbols)

    try:
        expr = parse_expr(
            expr_str,
            local_dict=local_dict,
            global_dict=global_dict,
            transformations=_TRANSFORMATIONS,
        )
    except Exception:
        raise ValueError("Could not parse expression.")

    if not isinstance(expr, sp.Basic):
        raise ValueError("Expression did not produce a math object.")
    return expr
