---
inclusion: always
---

# Architecture rules

Diagrams and rationale: `.kiro/design/system-architecture.md`.

## Module ownership

| Path | Owns | Must not |
| --- | --- | --- |
| `shared/catalog.js` | Fictional profiles, symptoms, authored checks; lookup (`findDevice`, `getGuide`, `getSymptoms`, `getSymptom`, `findAppliance`, `normalizeModel`) | Touch DOM, network, or `node:*` |
| `shared/safety.js` | `hazardDetected`, `STOP_MESSAGE`, `CLARIFICATIONS` | Generate text dynamically |
| `shared/repair-case.js` | Case format v1: `encodeCase`, `decodeCase` | Trust imported instruction text |
| `backend/decisions.js` | Groq decision request, retry/timeout, `validateDecision` | Return any text not from `shared/` |
| `backend/server.js` | Static allowlist, `/api/*` routes, CORS, request budget, `.env` loading, shutdown | Serve anything outside the allowlist |
| `frontend/app.js` | DOM, workflow state, OCR, localStorage, exports | Hold secrets or call Groq directly |
| `frontend/api-client.js` | `apiRequest(route, options)`; local hazard short-circuit | Skip the hazard check |
| `frontend/sw.js` | Offline app-shell cache | Cache `/api/*` or cross-origin responses |
| `scripts/build-pages.js` | Optional public-only static package | Copy `backend/`, `.env*`, `.kiro/`, tests |
| `tests/` | `node:test` suites | Hit the real network |

## Import direction

```
frontend ──► shared ◄── backend        tests ──► any        scripts ──► node:* only
```

- `shared/*` imports only other `shared/*`. It must run unchanged in browsers and Node.
- `frontend` never imports `backend` and vice versa.
- In the browser, `frontend/*.js` import shared code as `./shared/<file>.js`. The server maps `/shared/*` to `shared/`; the optional static build copies `shared/` to `dist/shared/`. Node test imports use `../shared/<file>.js`.

## Authored-content invariant

Only `shared/catalog.js` and `shared/safety.js` produce user-facing repair instructions. AI output is reduced to `{action, stepIndex?, clarification?}` and validated by `validateDecision`. The optional `/api/ask-wick` chat is labeled as fallible explanation and never alters workflow state.

## Public path lists: change together

Adding, renaming, or removing any browser-served file requires updating **all** of:

1. `backend/server.js` — `frontendFiles` / `sharedFiles` sets (or the `assets/` regex).
2. `frontend/sw.js` — `APP_SHELL`, and bump `CACHE_NAME` (`wickworks-vN`).
3. `scripts/build-pages.js` — `publicFiles` (and the `shared/` copy) when maintaining the optional static package.
4. `package.json` — `check` script entries.
5. `tests/server.test.js` and `tests/build-pages.test.js` — served/not-served assertions.

Private paths (`/.env`, `/backend/*`, `/render.yaml`, `/.kiro/*`, `/tests/*`) must keep returning 404.
