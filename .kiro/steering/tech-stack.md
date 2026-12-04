---
inclusion: always
---

# Tech stack

## Runtime and tooling (fixed)

| Concern | Choice | Source of truth |
| --- | --- | --- |
| Language | JavaScript ES modules (`"type": "module"`) | `package.json` |
| Runtime | Node.js ≥20 (CI and Render use 22) | `package.json` `engines`, `.github/workflows/ci.yml`, `render.yaml` |
| Dependencies | **None.** No `node_modules`, no lockfile | `package.json` |
| Server | `node:http` in `backend/server.js` | |
| Tests | `node:test` + `node:assert/strict` in `tests/*.test.js` | `npm test` |
| Browser | Plain HTML/CSS/JS, service worker, Web App Manifest | `frontend/` |
| OCR | Tesseract.js `@5` loaded at runtime from jsDelivr, in-browser only | `frontend/app.js` |
| AI provider | Groq OpenAI-compatible API (`api.groq.com/openai/v1`), called **only** from `backend/` | `backend/decisions.js`, `backend/server.js` |
| Hosting | Render Web Service (single origin) | `render.yaml` |

Groq models in code: decisions use `openai/gpt-oss-20b` with strict `json_schema`; chat allowlist `GROQ_MODELS` = `openai/gpt-oss-20b`, `openai/gpt-oss-120b`, `qwen/qwen3.8-27b`. Change model IDs only after checking https://console.groq.com/docs/models.

## Commands

| Command | Does |
| --- | --- |
| `npm start` | `node backend/server.js`, port `PORT` or 4173 |
| `npm test` | `node --test tests/*.test.js` |
| `npm run check` | `node --check` on frontend/backend/shared/scripts entry files |
| `npm run build` | Optional static packaging utility → `dist/`; Render deploys directly from the repository root |

Render build = `npm run check && npm test`. A change is not done until both pass locally.

## Rules

- Do not add npm packages, frameworks, bundlers, transpilers, TypeScript, linters, or test libraries without explicit user approval.
- Use only Node built-ins (`node:*`) and standard Web APIs. Before using an API, confirm it exists in Node 20 and evergreen browsers; do not guess option names (e.g. `AbortSignal.timeout`, `Response.json` are fine; verify anything newer).
- Do not invent Groq request fields. Use only fields already in `backend/decisions.js` / `backend/server.js` or documented at https://console.groq.com/docs.
- Secrets: `GROQ_API_KEY` lives in `.env` (local, git-ignored, loaded only when `NODE_ENV !== "production"`) or Render's secret store. Never in `frontend/`, `runtime-config.js`, logs, tests, or docs. `RENDER_API_KEY` lives only in `.env.render.local`.
- `frontend/runtime-config.js` holds a public base URL only. Render uses the same-origin default.
- Treat all user-entered values as untrusted. Use DOM text APIs or `escapeHtml` for any HTML string.
- Validate external URLs (HTTPS only) and use safe external-link attributes.
- Maintain keyboard usability, responsive layouts, visible focus, and reduced-motion support.
- Never claim a feature works offline if it depends on the network (Groq, OCR library download, external search).
