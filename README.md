# AutoWeave Prototype

Monorepo containing:
- `web/`: React + TypeScript + Vite + TailwindCSS + shadcn/ui primitives + React Flow + Zustand
- `server/`: FastAPI + Pydantic + SQLModel
- `examples/`: Demo workflow configs (JSON/YAML)

## Quick Start (Docker)

1. Copy envs (optional):
   - `cp server/.env.example server/.env`
   - `cp web/.env.example web/.env`
2. Build & run:
   ```bash
   docker compose up --build
   ```
3. Open:
   - Web: http://localhost:5173
   - API: http://localhost:8000 (docs at `/docs`)

## Local Dev (without Docker)

- Server
  ```bash
  cd server
  python -m venv .venv && . .venv/Scripts/activate
  pip install -r requirements.txt
  uvicorn app.main:app --reload
  ```
  Visit http://localhost:8000/docs

- Web
  ```bash
  cd web
  npm install
  npm run dev
  ```
  Visit http://localhost:5173

## Structure
- `server/app/routes/workflows.py`: `/interpret` stub returns a demo 3-node workflow.
- `web/src/App.tsx`: React Flow canvas with basic node drafting.
- `examples/`: `summarize_pdf_email.{json,yaml}` sample workflow.

## Next
- Expand schema, add validation, real interpreter, and LangChain export.
