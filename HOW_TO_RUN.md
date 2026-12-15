# Running MathWolfram locally

You need **two terminals**: one for the Python API, one for the Next.js site.

1. **Terminal 1 – API**
   ```bash
   nix develop            # optional: sets up Python + Node for you
   ./scripts/dev-backend.sh
   ```
   You should see `Uvicorn running on http://0.0.0.0:8000`. API docs: http://localhost:8000/api/py/docs

2. **Terminal 2 – website**
   ```bash
   nix develop            # optional
   ./scripts/dev-frontend.sh
   ```
   Open http://localhost:3000.

The site forwards every `/api/py/...` request to port 8000, so start the API first or the symbolic
tools (solver, derivatives, integrals, limits, Laplace) will show an error. The physics and
electronics calculators work without it.

Stop either server with **Ctrl + C**. If a port is busy, find the process with `lsof -i :8000`
(or `:3000`) and stop it.
