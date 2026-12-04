# Design: WickWorks repair-case workflow

Requirements: `requirements.md` (R1–R8). Wire contracts: `.kiro/design/ux-or-api-contracts.md`. Topology and trust boundaries: `.kiro/design/system-architecture.md`.

## Layout

The code was restructured into `frontend/`, `backend/`, `shared/`, and `tests/`, and the result is verified: `npm run check` passes and 23/23 tests pass. Browser code imports `./shared/*.js`. The server maps `/shared/*` to `shared/`, and the Pages build copies `shared/` into `dist/shared/`.

## Interfaces

```js
// shared/catalog.js: pure data and lookups, isomorphic
APPLIANCES: Array<{id, ...}>          // ids: "coffee-maker" | "desk-fan" | "blender"
DEVICES:    Array<{id, applianceId, model, name, kind, icon}>
normalizeModel(value): string          // uppercase A–Z0–9 only
findAppliance(applianceId): Appliance | null
findDevice(value, applianceId = null): Device | null    // scoped to applianceId when given
getSymptoms(applianceId): Symptom[]   // unknown appliance → [general "other"]
getSymptom(applianceId, symptomId): Symptom             // unknown → "other"
getGuide(applianceId, symptomId): {title, steps: Array<{title, detail}>}

// shared/safety.js
CLARIFICATIONS: {safety, controls, result}               // authored strings
STOP_MESSAGE: string
hazardDetected(text): boolean                            // conservative regex

// shared/repair-case.js
encodeCase(plan): string                                 // {format, version: 1, case}
decodeCase(text): Plan                                   // throws Error with a user-safe message

// backend/decisions.js (server only; re-exports the safety.js names)
validateDecision(raw, guide, completed = []): {action, message, stepIndex?, step?, clarification?}  // throws
requestDecision({key, profile, guide, observation, completed, history = [], fetchImpl = fetch}): Promise<Decision>
  // throws Error; on 429, error.status = 429 and error.retryAfter is set

// frontend/api-client.js
apiRequest(route: "models" | "decision" | "ask-wick", options): Promise<Response>  // throws when offline or unconfigured
```

## Observation decision flow

```mermaid
sequenceDiagram
  participant U as User (frontend/app.js)
  participant C as api-client.js
  participant S as backend/server.js
  participant D as backend/decisions.js
  participant G as Groq
  U->>C: apiRequest("decision", {question, completed, history, stopped})
  alt stopped OR hazard in question/history
    C-->>U: {action:"stop", source:"safety-rule"} (no network)
  else
    C->>S: POST /api/decision
    S->>S: validate profile, symptom, completed[]
    alt hazard / sticky stop
      S-->>U: 200 stop, source safety-rule
    else all checks done
      S-->>U: 200 stop, source catalog
    else no key
      S-->>U: 503
    else budget exceeded
      S-->>U: 429 + Retry-After: 60
    else
      S->>D: requestDecision(...)
      D->>G: chat/completions (json_schema strict, 12s)
      G-->>D: {action, stepIndex, clarification}
      D->>D: validateDecision → authored text only
      D-->>S: decision / Error
      S-->>U: 200 {..., source:"groq"} or error status
    end
  end
```

## Workflow state

```mermaid
stateDiagram-v2
  [*] --> ChooseAppliance
  ChooseAppliance --> Identify
  Identify --> Identify: unknown model / OCR fail (manual-search offer)
  Identify --> ChooseSymptom: supported model
  ChooseSymptom --> Checks
  Checks --> Checks: confirm check (local)
  Checks --> Observe
  Observe --> Checks: continue (next authored check)
  Observe --> Observe: clarify (authored question)
  Observe --> Stopped: stop / hazard
  Checks --> Outcome: Fixed / still happening
  Stopped --> Outcome: Needs a technician (sticky)
  Outcome --> Saved: save to localStorage
  Saved --> Exported: JSON case + text summary
  Exported --> Saved: import elsewhere (decodeCase)
```

Workflow state lives in `state` inside `frontend/app.js`: `applianceId`, `device`, `symptomId`, `guideOutcome`, `checkedSteps`, `automation`, `identitySource`, `plans`, `manualLinks`. Persistence uses `persist(key, value)` on top of localStorage, and a failed write rolls the in-memory state back.

## Failure matrix

| Condition | Layer | Response | User sees | Retry |
| --- | --- | --- | --- | --- |
| Hazard text / prior stop / `stopped` | client, then server | 200 `stop` `safety-rule` | `STOP_MESSAGE` | n/a |
| All checks completed | server | 200 `stop` `catalog` | seek qualified help | n/a |
| Unknown appliance/model/symptom | server | 400 | choose recognized model | user |
| Invalid `completed[]` | server | 400 | invalid progress | user |
| Empty observation | server | 400 | describe first | user |
| Body > 16 KB / bad JSON | server | 400 | invalid request | user |
| Disallowed Origin | server | 403 | n/a | no |
| No `GROQ_API_KEY` | server | 503 | Wick unavailable, checks remain | no |
| Local budget (2 active / 10 per min) | server | 429, `Retry-After: 60` | Wick busy | after wait |
| Groq 429 | decisions | 429 + `retryAfter` (≤3600) | wait; don't repeat the physical check | no auto retry |
| Network error / Groq 5xx | decisions | retry once, then 502 | could not connect | 1 auto |
| Timeout (12 s per attempt) | decisions | counts as network error | same as above | 1 auto |
| Groq 401 | decisions | 502 | credential rejected | no |
| `finish_reason ≠ stop` / bad JSON / out-of-flow action | decisions | 502 | could not confirm a safe step | no |
| `API_BASE_URL` null (Pages, no API) | client | throws | cloud not connected | no |
| Non-JSON response | client | throws | service unavailable | no |
| Case import invalid | shared | throws | specific reason | user |

## Invariants

1. No provider text ever reaches the workflow UI. Messages come from `guide.steps[i].detail`, `CLARIFICATIONS`, or `STOP_MESSAGE`.
2. Hazard stops do not depend on the network, the API key, or the budget.
3. Once a case is stopped, it stays stopped across reload, reopen, export, and import.
4. Unknown inputs never unlock guessed checks.
5. Secrets never leave `backend/`. The static allowlist is the only route to files on disk.
