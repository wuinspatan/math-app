"""
core/user_input.py
Friendlier input for the newer tools (integrals, equation solver), on top of
the allowlisted parser in core/safe_parse.py.

Adds two conveniences before handing the text to safe_parse:
  * implicit multiplication after a number or ")" (3x, 2pi, 2sin(x), (x+1)(x-1))
    and between operands separated by a space (x e^x, x sin(x))
  * "e" means Euler's number and "π" means pi
"""

import re

import sympy as sp

from core.safe_parse import ALLOWED_FUNCTIONS, safe_parse

# A digit followed by a letter or "(", unless it is scientific notation (1e5).
_NUM_THEN_NAME = re.compile(r"(\d)(?![eE][+-]?\d)(?=[A-Za-z(])")
# ")" followed by a letter, digit or "(".
_PAREN_THEN = re.compile(r"\)(?=[A-Za-z0-9(])")
# Two operands separated only by spaces ("x e^x", "2 x"): the word before the gap.
_SPACE_GAP = re.compile(r"([A-Za-z0-9_]+|\))\s+(?=[A-Za-z0-9(])")


def _space_to_times(m: re.Match) -> str:
    word = m.group(1)
    if word in ALLOWED_FUNCTIONS:  # "sin (x)" stays a call
        return word
    return word + "*"


def parse_user_math(text: str, symbols: dict[str, sp.Symbol]) -> sp.Expr:
    text = (text or "").replace("π", "pi").replace("−", "-")
    text = _SPACE_GAP.sub(_space_to_times, text.strip())
    text = _NUM_THEN_NAME.sub(r"\1*", text)
    text = _PAREN_THEN.sub(")*", text)
    names = {"e": sp.E, **symbols}
    return safe_parse(text, names)
