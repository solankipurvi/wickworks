---
inclusion: always
---

# Coding standards

## Scope

- Change only what the task requires. No drive-by refactors, renames, reformatting, or new features.
- Match the surrounding file's style (quotes, compactness). Do not reformat dense one-line code you did not otherwise change.
- One concern per change. If a change spans modules, say why in the task or commit.

## No hallucinated code

- Before calling a function, confirm it is exported: search `export function <name>` / `export const <name>`.
- Before referencing a route, field, storage key, or file, find it in code. Cite the file when documenting it.
- Never invent API response fields. Request/response shapes live in `.kiro/design/ux-or-api-contracts.md`; update that file when code changes them.
- If something cannot be verified, say so and leave it out instead of guessing.

## Input and errors

- Validate at the server boundary (`backend/server.js`): type-check, cap lengths (`question` 1200 chars, history 6 items, body 16 KB), reject unknown appliance/model/symptom with 400.
- In the browser, render user or imported text with `textContent` or `escapeHtml`, never raw `innerHTML`.
- Every error message tells the user the safe fallback (use saved checks, stop, seek qualified help). Never return provider error bodies or stack traces.
- Network calls take a timeout (`AbortSignal.timeout`) and an injectable `fetchImpl` where tests need it.

## Tests

- Location: `tests/<module>.test.js`, using `node:test` and `node:assert/strict`.
- No real network: inject `fetchImpl` or spawn `backend/server.js` with `GROQ_API_KEY: ''` as `tests/server.test.js` does.
- Any change to `hazardDetected`, `validateDecision`, `decodeCase`, catalog guides, or the static allowlist needs a test that would fail without the change.

## Definition of done

1. `npm run check && npm test` pass.
2. Requirement IDs and the traceability table in `.kiro/specs/repair-guide/requirements.md` reflect the change.
3. `.kiro/specs/repair-guide/tasks.md` checkbox updated, with the verification you actually ran.
4. If a public file changed: the five path lists in `architecture.md` are in sync.
