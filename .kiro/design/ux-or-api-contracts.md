# UX and API contracts

Source of truth is the code. Update this file in the same change as any route, field, storage key, or case format edit.

## HTTP routes (`backend/server.js`)

| Method & path | Request | 200 response | Errors |
| --- | --- | --- | --- |
| `GET`/`HEAD /healthz` | n/a | `{"status":"ok","service":"wickworks"}`, `Cache-Control: no-store` | n/a |
| `GET /api/models` | n/a | `{configured:false, models:[]}` or `{configured:true, models:[{id, contextWindow}], error?}` | always 200 |
| `POST /api/decision` | see below | decision | 400, 403, 429, 502, 503 |
| `POST /api/ask-wick` | see below | `{answer, model, rateLimits}` or workflow `{steps, model, source:"catalog", rateLimits}` | 400, 403, 429, 502, 503 |
| `OPTIONS /api/*` | n/a | 204 with CORS headers | 403 for an origin not on the allowlist |
| other `/api/*` | n/a | n/a | 404 `{error:"Not found"}` |
| static | allowlisted paths only | file | 404, 405 (non-GET/HEAD) |

All JSON errors use `{error: string, retryAfter?: number, rateLimits?: object}`.

### `POST /api/decision`

```json
{
  "applianceId": "desk-fan",
  "deviceModel": "TF-310",
  "symptomId": "fan-no-power",
  "question": "The switch moves normally and the cord looks intact.",
  "completed": [0],
  "history": [{ "question": "…", "action": "continue" }],
  "stopped": false
}
```

Server constraints: `question` is trimmed and capped at 1200 chars, then required. `completed` must be unique integers that index real steps. `history` is reduced to its last 6 entries (`question` ≤1200 chars, `action` ≤20 chars). The body may not exceed 16 KB.

Responses:

```json
{ "action": "continue", "stepIndex": 1, "step": {"title":"…","detail":"…"}, "message": "<step.detail>", "source": "groq" }
{ "action": "clarify", "clarification": "controls", "message": "<CLARIFICATIONS.controls>", "source": "groq" }
{ "action": "stop", "message": "<STOP_MESSAGE>", "source": "safety-rule" | "catalog" | "groq" }
```

The `catalog` stop message is: "You have completed the available checks. If the issue persists, leave the appliance off and seek qualified help."

### `POST /api/ask-wick`

```json
{ "model": "openai/gpt-oss-20b", "question": "…", "applianceId": "…", "deviceModel": "…", "symptomId": "…", "mode": "workflow?", "stepIndex": 0 }
```

`model` must be in `GROQ_MODELS`. A hazard question returns a fixed answer with `model: "Safety rule · no AI call"`. Chat answers are fallible explanations and never change workflow state.

### Groq decision schema (`backend/decisions.js`)

```json
{ "action": "continue|clarify|stop", "stepIndex": "integer|null", "clarification": "safety|controls|result|null" }
```

Settings: `temperature: 0`, `reasoning_effort: "low"`, `max_completion_tokens: 1500`, `strict: true`. The response is accepted only when `finish_reason === "stop"`.

## Repair case format v1 (`shared/repair-case.js`)

```json
{
  "format": "wickworks-repair-case",
  "version": 1,
  "case": {
    "applianceId": "desk-fan", "model": "TF-310", "symptomId": "fan-no-power",
    "checks": [{ "title": "ignored on import", "checked": true }],
    "outcome": "In progress | Fixed | Needs a technician",
    "identitySource": "…", "manualLink": "https://… | null",
    "observations": [{ "question": "…", "action": "continue|clarify|stop", "message": "…", "source": "…", "createdAt": "…" }]
  }
}
```

Import rules:

| Rule | Value |
| --- | --- |
| Max size | 100 000 chars |
| Format/version | exactly `wickworks-repair-case` / `1` |
| Profile | `findDevice(model, applianceId)` must match, and the symptom must exist for that appliance |
| Checks | length must equal `getGuide(...).steps.length`; titles are rebuilt from the catalog |
| Outcome | `Needs a technician` if imported as such or any observation is `stop`; otherwise `Fixed`/`In progress`, with anything else → `In progress` |
| Observations | max 30; question ≤1200 chars, message ≤2000, createdAt ≤40; action coerced to the enum (unknown → `clarify`); `source = "imported-unverified"` |
| Identity | `identitySource = "Imported case · unverified"` |

## Browser storage (`frontend/app.js`)

| Key | Content |
| --- | --- |
| `fixit-seance-repair-log-v1` | saved cases (array) |
| `fixit-seance-manual-links-v1` | `{deviceId: httpsUrl}` |
| `wickworks-appliance-suggestions-v1` | user appliance suggestions (local only; downloadable/removable) |

The `fixit-seance-*` keys are legacy names. Renaming them would orphan existing users' history, so do not rename without a migration.

Service worker cache: `CACHE_NAME = "wickworks-vN"`. Activation deletes other `wickworks-*` and `fixit-seance-*` caches.

## UI state inventory

| Area | States |
| --- | --- |
| Identify | empty · supported · unsupported (manual search offered) · wrong category · OCR loading · OCR success (verify) · OCR no match · OCR failure |
| Guide | choose symptom · checks listed · check confirmed · guided run running/paused/stopped · completed |
| Observation | idle · submitting · continue · clarify · stop (sticky) · unavailable (503/502) · busy (429) · not connected (Pages without API) |
| Outcome | In progress · Fixed · Needs a technician (disables guided run) |
| History | empty · saved · updated · reopened · imported (unverified) · import error · deleted |
| Connectivity | online · offline with cached shell (checks and stops work; AI, OCR first use, and search do not) |

Accessibility: everything reachable by keyboard, visible focus, `aria-live` toasts (`#toast-region`), `aria-pressed` on appliance choices, reduced-motion support, usable at narrow mobile widths.
