# MathWolfram

Step-by-step calculators for **math, calculus, physics, electrical and electronics**, built with
**Next.js 14 + Tailwind + KaTeX** and a **FastAPI + SymPy** backend. The whole app (site and API)
deploys as **one Vercel project**.

---

## Tools

| Subject | Tools |
|---------|-------|
| **Math** | Equation solver (with steps), unit converter (12 categories), number base converter, matrix calculator |
| **Calculus** | Derivatives, integrals (indefinite and definite), limits, Laplace transform, all with LaTeX steps |
| **Physics** | Kinematics (SUVAT) solver, projectile motion with trajectory plot |
| **Electrical** | Ohm's law & power, resistor color code (4/5 band), series & parallel R/C/L |
| **Electronics** | RC charge/discharge curves, RLC resonance (f₀, Q, bandwidth, response), voltage divider |

Every tool has its own page: `/<subject>/<tool>`, e.g. `/electrical/ohms-law`. The home page lists
everything and has a search box.

Symbolic tools (solver, derivatives, integrals, limits, Laplace, base converter, matrix) call the
Python API. The engineering and physics calculators run entirely in the browser.

The derivative steps name the rule used at each stage (sum, constant multiple, power, chain,
**product** and **quotient**) and show u, v, u′ and v′ before simplifying. The limit steps try
direct substitution first; for 0/0 or ∞/∞ fractions they apply **L'Hôpital's Rule**, repeating it
up to 5 times.

---

## Project structure

```
.
├── api/index.py          ← Vercel Python function: imports the FastAPI app from backend/
├── backend/              ← FastAPI + SymPy (also runnable locally with uvicorn)
│   ├── main.py           ← routes are mounted under /api/py
│   ├── core/             ← math logic (calculus, integrals, algebra, laplace, safe_parse, sandbox…)
│   ├── routers/          ← HTTP endpoints
│   └── tests/            ← pytest suite
├── src/
│   ├── app/              ← Next.js App Router: home, /[subject], /[subject]/[tool]
│   ├── components/
│   │   ├── tools/        ← new calculators (one file per tool)
│   │   ├── features/     ← original calculators (converter, matrix, derivatives, limits, Laplace)
│   │   └── ui/           ← shared UI (Card, Field, Stat, LineChart, MathSteps…)
│   └── lib/
│       ├── tools.ts      ← registry of subjects and tools (drives nav, home and search)
│       ├── api.ts        ← fetch helpers for /api/py
│       └── format.ts     ← SI-prefix parsing/formatting
├── next.config.js        ← dev proxy: /api/py/* → localhost:8000
├── vercel.json           ← function config for api/index.py
├── requirements.txt      ← Python deps installed by Vercel
└── package.json
```

### Adding a tool

1. Create `src/components/tools/MyTool.tsx` (a client component).
2. Register it in `src/components/ToolRenderer.tsx`.
3. Add an entry to `TOOLS` in `src/lib/tools.ts`.

If it needs SymPy, add a module in `backend/core/`, a router in `backend/routers/`, mount it in
`backend/main.py` under `/api/py/...`, and wrap the work in `run_limited` from `core/sandbox.py`.

---

## Local development

Two terminals. With Nix, run `nix develop` first; it creates `backend/.venv` and installs Node modules.

```bash
# Terminal 1 – API on http://localhost:8000 (docs at /api/py/docs)
./scripts/dev-backend.sh

# Terminal 2 – site on http://localhost:3000
./scripts/dev-frontend.sh
```

Without Nix:

```bash
cd backend && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt && uvicorn main:app --reload --port 8000

# in another terminal, from the repo root
npm install && npm run dev
```

The Next.js dev server proxies `/api/py/*` to the local API, so no environment variables are needed.

### Tests

```bash
cd backend
pip install -r requirements-dev.txt   # or: pip install pytest httpx
pytest
```

```bash
npm run lint && npm run build
```

---

## Deploy to Vercel

1. In Vercel, **Add New → Project** and import this repo.
2. Leave **Root Directory** as the repo root (`./`). Vercel detects Next.js automatically and
   deploys `api/index.py` as a Python function using `requirements.txt`.
3. Click **Deploy**. No environment variables are required.

After deploying, check:

- `https://<your-app>.vercel.app/api/py` returns `{"status": "ok", …}`
- `https://<your-app>.vercel.app/api/py/docs` shows the interactive API docs
- the Integrals and Equation Solver pages return results

### Optional settings

| Variable | Where | Default | Purpose |
|----------|-------|---------|---------|
| `COMPUTE_TIMEOUT_SECONDS` | Vercel / `backend/.env` | `5` | Max time for one SymPy calculation |
| `COMPUTE_MEMORY_MB` | Vercel / `backend/.env` | `1024` | Memory cap per calculation |
| `COMPUTE_ISOLATION` | Vercel / `backend/.env` | `process` | `inline` skips the child process |
| `ALLOWED_ORIGINS` | `backend/.env` | `*` | CORS, only relevant if the API is hosted separately |
| `NEXT_PUBLIC_API_URL` | Vercel | `/api/py` | Point the site at a separately hosted API |

The Python function has `maxDuration: 30` in `vercel.json`; the Hobby plan allows up to 60 s.

---

## API

All endpoints are `POST` with a JSON body, under `/api/py`:

| Endpoint | Body |
|----------|------|
| `/convert` | `{ "value": "FF", "from_base": "hex" }` |
| `/matrix/{add,subtract,multiply}` | `{ "a": [[1,2],[3,4]], "b": [[5,6],[7,8]] }` |
| `/calculus/diff` | `{ "expression": "x^2 sin(x)" }` |
| `/calculus/limit` | `{ "expression": "sin(x)/x", "value": "0" }` |
| `/integral` | `{ "expression": "x e^x", "lower": "0", "upper": "1" }` (limits optional) |
| `/solve` | `{ "equation": "x^2 - 5x + 6 = 0" }` |
| `/laplace` | `{ "expression": "sin(2*t)" }` |
