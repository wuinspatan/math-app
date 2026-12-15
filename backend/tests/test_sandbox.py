import multiprocessing.synchronize

import pytest

from core import sandbox
from core.calculus import compute_diff


def test_does_not_need_semaphores(monkeypatch):
    """Serverless runtimes (Vercel/AWS Lambda) have no /dev/shm, so any
    SemLock-based primitive fails there. The sandbox must not use them."""
    def boom(*a, **k):
        raise OSError(38, "Function not implemented")
    monkeypatch.setattr(multiprocessing.synchronize.SemLock, "__init__", boom)
    assert sandbox.run_limited(compute_diff, "x**2")["result"] == "2*x"
    assert sandbox._process_unavailable is False


def test_timeout_kills_job():
    with pytest.raises(sandbox.ComputeTimeout):
        sandbox.run_limited(compute_diff, "9**9**9**9", timeout=1)


def test_value_error_passes_through():
    with pytest.raises(ValueError, match="Unknown function"):
        sandbox.run_limited(compute_diff, "foo(x)")


def test_falls_back_inline_when_processes_unavailable(monkeypatch):
    def no_fork(self):
        raise OSError(38, "Function not implemented")
    monkeypatch.setattr(sandbox._CTX.Process, "start", no_fork)
    monkeypatch.setattr(sandbox, "_process_unavailable", False)
    assert sandbox.run_limited(compute_diff, "x**3")["result"] == "3*x**2"
    assert sandbox._process_unavailable is True
