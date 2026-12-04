# Requirements: WickWorks repair-case workflow (end to end)

## Goal

A user picks one of three fictional appliance families, identifies a supported model (typed, picked, or scanned), chooses a symptom, works through authored low-risk external checks, describes observations that a constrained AI turns into continue / clarify / stop, is stopped locally on hazards, and leaves with a portable repair case and technician summary. Nothing outside the authored catalog ever becomes a repair instruction.

## Glossary

| Term | Meaning | Code |
| --- | --- | --- |
| Appliance | `coffee-maker`, `desk-fan`, `blender` | `APPLIANCES` in `shared/catalog.js` |
| Profile | Fictional device record (e.g. `TF-310`) | `DEVICES` |
| Guide | Ordered authored checks for appliance + symptom | `getGuide()` |
| Check | One step `{title, detail}` in a guide | `guide.steps[i]` |
| Observation | Free text the user reports after a check | `/api/decision` `question` |
| Decision | `continue` (next check) · `clarify` (predefined question) · `stop` | `validateDecision()` |
| Case | Saved repair: profile, symptom, checks, observations, outcome | `shared/repair-case.js` |
| Outcome | `In progress` · `Fixed` · `Needs a technician` | `frontend/app.js` |

## Requirements (EARS)

### R1 Appliance and model identification
1. THE SYSTEM SHALL offer exactly three appliance types: coffee-maker, desk-fan, blender.
2. WHEN a model is entered, THE SYSTEM SHALL normalize it to uppercase letters and digits before matching.
3. THE SYSTEM SHALL match a model only within the selected appliance type; a model from another type SHALL NOT match.
4. IF the model is empty or unknown, THEN THE SYSTEM SHALL show no repair checks and SHALL offer an official-manual search.
5. WHEN OCR reads a label, THE SYSTEM SHALL require the user to verify the recognized text before continuing.
6. IF OCR fails or its library cannot load, THEN manual model entry SHALL remain usable.
7. THE SYSTEM SHALL record how the model was identified (`identitySource`).

### R2 Symptoms and authored checks
1. THE SYSTEM SHALL list symptoms scoped to the selected appliance, each with a bounded authored guide.
2. IF a symptom ID is unknown, THEN THE SYSTEM SHALL use that appliance's conservative "Something else" guide.
3. Leak guides SHALL put safe shutdown first and SHALL NOT suggest a test cycle.
4. Fan guides SHALL NOT ask the user to reach through or remove a guard; blender guides SHALL NOT ask the user to touch blades or bypass an interlock.
5. WHEN a user confirms a check, THE SYSTEM SHALL advance locally without calling the AI provider.

### R3 Observation decisions
1. WHEN an observation is submitted, THE SYSTEM SHALL return exactly one of `continue`, `clarify`, `stop`.
2. `continue` SHALL only select the first incomplete check, and its message SHALL be that check's authored `detail`.
3. `clarify` SHALL only use a key in `CLARIFICATIONS` (`safety`, `controls`, `result`) and its authored text.
4. `stop` SHALL always return `STOP_MESSAGE`, regardless of any provider-supplied message.
5. THE SYSTEM SHALL send the provider only the profile, approved checks, completed indices, the last 6 observations, and the current observation.
6. WHEN all checks are completed, THE SYSTEM SHALL return stop with source `catalog` without calling the provider.

### R4 Local safety stop
1. IF an observation matches `hazardDetected`, THEN THE SYSTEM SHALL stop before any network call (client) and before any provider call (server).
2. IF any prior observation in history was a stop or a hazard, or `stopped` is true, THEN THE SYSTEM SHALL stop again (stop is sticky).
3. WHILE the outcome is `Needs a technician`, THE SYSTEM SHALL disable the guided run and ignore `continue` results.
4. The chat route `/api/ask-wick` SHALL answer hazard questions with a fixed safety rule and no provider call.

### R5 Provider failure handling
1. IF `GROQ_API_KEY` is not configured, THEN `/api/decision` SHALL return 503 with a fallback message, while the local checks keep working.
2. IF more than 2 requests are active or 10 requests arrive in the current minute, THEN THE SYSTEM SHALL return 429 with `Retry-After: 60`.
3. IF Groq returns 429, THEN THE SYSTEM SHALL NOT retry, and SHALL return `retryAfter` (from the header, capped at 3600; default 60).
4. IF a network error or 5xx occurs, THEN THE SYSTEM SHALL retry once; each attempt SHALL time out after 12 s.
5. IF the output is truncated (`finish_reason ≠ "stop"`), malformed JSON, or outside the approved flow, THEN THE SYSTEM SHALL return an unavailable error and never an inferred decision.
6. IF Groq returns 401, THEN the message SHALL say the credential was rejected, without exposing the key.

### R6 History, export/import, technician summary
1. THE SYSTEM SHALL save, update, reopen, and delete cases in localStorage only.
2. WHEN exporting, THE SYSTEM SHALL produce JSON `{format:"wickworks-repair-case", version:1, case}` and a plain-text technician summary.
3. WHEN importing, THE SYSTEM SHALL reject files over 100 KB, unknown formats or versions, unsupported or mismatched model/appliance/symptom, and check counts that differ from the catalog guide.
4. On import, THE SYSTEM SHALL rebuild check titles from the catalog, ignoring imported titles.
5. On import, IF the outcome is `Needs a technician` or any observation is a stop, THEN the outcome SHALL stay `Needs a technician`.
6. On import, THE SYSTEM SHALL mark observations `imported-unverified` (max 30, each field length-capped), and set `identitySource` to `Imported case · unverified`.
7. Exports SHALL NOT include label photos.

### R7 Offline and static deployment
1. AFTER one online visit, THE SYSTEM SHALL load the app shell and catalog offline.
2. THE service worker SHALL NOT cache `/api/*` or cross-origin responses.
3. `npm run build` SHALL produce a `dist/` containing only public files plus `shared/`, using relative URLs.
4. The build SHALL reject an `API_BASE_URL` that is non-HTTPS (except localhost), contains credentials, a query, or a fragment.
5. IF `API_BASE_URL` is null, THEN cloud decisions SHALL report not connected, while local checks and hazard stops still work.

### R8 Server boundary
1. THE SYSTEM SHALL serve only allowlisted frontend files, `/shared/{catalog,safety,repair-case}.js`, and `/assets/*` images; everything else SHALL return 404.
2. Request bodies over 16 KB SHALL be rejected with 400.
3. Cross-origin `/api/*` requests SHALL be allowed only from the same host or an origin listed in `ALLOWED_ORIGINS`; others SHALL get 403.
4. `GET`/`HEAD /healthz` SHALL return `{status:"ok", service:"wickworks"}` with `Cache-Control: no-store`, without calling Groq or revealing credential status.
5. On SIGTERM, THE SYSTEM SHALL stop accepting connections, let active ones finish, and exit within 10 s.
6. `.env` SHALL be loaded only when `NODE_ENV !== "production"`.

## Traceability

| ID | Implemented in | Verified by |
| --- | --- | --- |
| R1.1–R1.4 | `shared/catalog.js` (`findDevice`, `normalizeModel`) | `tests/catalog.test.js` |
| R1.5–R1.7 | `frontend/app.js` | untested: manual rehearsal |
| R2.1–R2.4 | `shared/catalog.js` | `tests/catalog.test.js` |
| R2.5 | `frontend/app.js` | untested: manual rehearsal |
| R3.1–R3.4 | `backend/decisions.js` `validateDecision` | `tests/decisions.test.js` |
| R3.5 | `backend/decisions.js` `requestDecision`, `backend/server.js` | untested |
| R3.6 | `backend/server.js` | untested |
| R4.1 (detector) | `shared/safety.js` | `tests/decisions.test.js` |
| R4.1–R4.2 (routing) | `frontend/api-client.js`, `backend/server.js` | untested |
| R4.3 | `frontend/app.js` | untested: manual rehearsal |
| R4.4 | `backend/server.js` | untested |
| R5.1, R5.2, R5.6 | `backend/server.js`, `backend/decisions.js` | untested |
| R5.3–R5.5 | `backend/decisions.js` | `tests/decisions.test.js` |
| R6.1, R6.2, R6.7 | `frontend/app.js`, `shared/repair-case.js` | untested: manual rehearsal |
| R6.3–R6.6 | `shared/repair-case.js` | `tests/repair-case.test.js` |
| R7.1–R7.2 | `frontend/sw.js` | untested: manual rehearsal |
| R7.3–R7.4 | `scripts/build-pages.js` | `tests/build-pages.test.js` |
| R7.5 | `frontend/api-client.js` | untested |
| R8.1, R8.4, R8.5, R8.6 (production) | `backend/server.js` | `tests/server.test.js` |
| R8.2, R8.3 | `backend/server.js` | untested |

Untested rows are tracked in `tasks.md` → Quality gaps.

## Out of scope

- Real products, real manufacturer manuals, or any claim of manufacturer endorsement.
- Internal or electrical repair, professional diagnosis, emergency response, or any guarantee that a fix works.
- Appliance types beyond the three listed (built-in, commercial, espresso, pod, and so on).
- Accounts, authentication, cloud sync, or server-side storage of photos, cases, or history.
- Sensing, connecting to, or controlling physical appliances.
- Certified diagnoses: exported cases are records, not certifications.
- Durable rate limits, quotas, monitoring, or abuse protection beyond the per-process memory budget.
- Verifying external search results, repair providers, or user-saved manual links.
