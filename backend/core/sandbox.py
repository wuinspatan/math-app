"""
core/sandbox.py
Run SymPy work with a hard time limit.

SymPy is pure Python and CPU-bound, so a thread cannot be interrupted once
it is stuck in e.g. 9**9**9**9 or a hard limit/integral. By default each
job runs in its own child process (multiprocessing.Process + Pipe); if it
runs past the limit, the child is killed and the request gets an error.

Only Process and Pipe are used on purpose: no Pool, Queue, Lock or
Semaphore, which need /dev/shm and fail on AWS-Lambda-style serverless
runtimes such as Vercel's Python functions. On Linux the child is forked
from the already-warm server, so the cost per request is a few ms.

If a child process cannot be started at all, the job runs in-process and
the platform's own request limit (e.g. Vercel's maxDuration) is the only
time limit. The input length cap in safe_parse still applies.

Settings (environment variables):
  COMPUTE_TIMEOUT_SECONDS  per-request limit, default 5
  COMPUTE_MEMORY_MB        address-space cap per child (Linux/macOS only),
                           default 1024; 0 disables it
  COMPUTE_ISOLATION        "process" (default) or "inline" to skip the
                           child process entirely
"""

from __future__ import annotations

import logging
import multiprocessing
import os
import sys

log = logging.getLogger(__name__)

COMPUTE_TIMEOUT_SECONDS = float(os.getenv("COMPUTE_TIMEOUT_SECONDS", "5"))
COMPUTE_MEMORY_MB = int(os.getenv("COMPUTE_MEMORY_MB", "1024"))
COMPUTE_ISOLATION = os.getenv("COMPUTE_ISOLATION", "process").lower()

# fork on Linux (fast, the child already has SymPy loaded); spawn elsewhere.
_CTX = multiprocessing.get_context(
    "fork" if sys.platform.startswith("linux") else "spawn"
)

_process_unavailable = False


class ComputeTimeout(Exception):
    """The job ran past COMPUTE_TIMEOUT_SECONDS and was killed."""


class ComputeFailed(Exception):
    """The child died (e.g. hit the memory cap) before returning."""


def _limit_memory(memory_mb: int) -> None:
    if memory_mb <= 0:
        return
    try:
        import resource  # not available on Windows
        limit = memory_mb * 1024 * 1024
        resource.setrlimit(resource.RLIMIT_AS, (limit, limit))
    except (ImportError, ValueError, OSError):
        pass


def _child(conn, func, args, memory_mb: int) -> None:
    _limit_memory(memory_mb)
    try:
        result = ("ok", func(*args))
    except ValueError as exc:
        result = ("value_error", str(exc))
    except MemoryError:
        result = ("failed", None)
    except Exception as exc:  # anything else: report without internals
        result = ("value_error", f"Calculation failed: {type(exc).__name__}")
    try:
        conn.send(result)
    finally:
        conn.close()


def _run_in_process(func, args, limit: float):
    recv_conn, send_conn = _CTX.Pipe(duplex=False)
    proc = _CTX.Process(
        target=_child,
        args=(send_conn, func, args, COMPUTE_MEMORY_MB),
        daemon=True,
    )
    try:
        proc.start()
    finally:
        send_conn.close()  # parent keeps only the read end
    try:
        if not recv_conn.poll(limit):
            raise ComputeTimeout(
                f"The calculation took longer than {limit:g} seconds and was stopped."
            )
        try:
            status, payload = recv_conn.recv()
        except EOFError:  # child died without sending (OOM kill, crash)
            raise ComputeFailed(
                "The calculation used too many resources and was stopped."
            )
    finally:
        recv_conn.close()
        if proc.is_alive():
            proc.kill()
        proc.join(1)

    if status == "ok":
        return payload
    if status == "value_error":
        raise ValueError(payload)
    raise ComputeFailed("The calculation used too many resources and was stopped.")


def run_limited(func, *args, timeout: float | None = None):
    """
    Run func(*args) under the time limit and return its result.

    func must be a module-level function and its arguments and result must
    be picklable. A ValueError raised by func is re-raised here with the
    same message. Raises ComputeTimeout or ComputeFailed otherwise.
    """
    global _process_unavailable
    limit = COMPUTE_TIMEOUT_SECONDS if timeout is None else timeout

    if COMPUTE_ISOLATION != "inline" and not _process_unavailable:
        try:
            return _run_in_process(func, args, limit)
        except OSError as exc:
            # The runtime can't start processes or pipes. Remember that and
            # run in-process for the rest of this instance's life.
            _process_unavailable = True
            log.warning(
                "Child processes unavailable (%s); running SymPy inline, "
                "relying on the platform's request time limit.", exc,
            )

    return func(*args)
