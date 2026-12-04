# System architecture

## Trust boundaries

```mermaid
flowchart LR
  subgraph Browser["Browser (untrusted user input)"]
    UI["frontend/app.js<br/>workflow, DOM, exports"]
    AC["frontend/api-client.js<br/>local hazard stop"]
    SW["frontend/sw.js<br/>app-shell cache"]
    SH1["shared/*<br/>catalog · safety · repair-case"]
    LS[("localStorage<br/>cases, manual links, suggestions")]
    UI --> AC --> SH1
    UI --> SH1
    UI <--> LS
  end
  subgraph Node["Node service (holds secret)"]
    SV["backend/server.js<br/>allowlist · CORS · budget · routes"]
    DC["backend/decisions.js<br/>request + validateDecision"]
    SH2["shared/*"]
    ENV[["GROQ_API_KEY<br/>.env (dev) / Render secret"]]
    SV --> DC --> SH2
    SV --> SH2
    ENV -.-> SV
  end
  G["Groq API<br/>selects action only"]
  OCR["jsDelivr<br/>tesseract.js@5"]
  AC -- "POST /api/decision, /api/ask-wick<br/>GET /api/models" --> SV
  DC -- "json_schema strict, 12s" --> G
  UI -- "first OCR use" --> OCR
```

What crosses each boundary:

| Boundary | Sent | Never sent |
| --- | --- | --- |
| Browser → Node | appliance/model/symptom IDs, observation ≤1200 chars, completed indices, last 6 notes | photos, localStorage, keys |
| Node → Groq | profile, approved checks, progress, observations | user identity, photos, other cases |
| Groq → Node | `{action, stepIndex, clarification}` | anything rendered verbatim in the workflow |
| Browser → jsDelivr | library and language data download | label image (OCR runs locally) |
| Case file → Browser | IDs, check states, notes | instruction text (rebuilt from the catalog) |

## Why each folder exists

| Folder | Reason |
| --- | --- |
| `frontend/` | Everything a browser may fetch. The Render server's allowlist pulls files from here (plus the public subset in `shared/`). |
| `backend/` | Code that may see secrets or talk to Groq. It is never served, and tests assert that it returns 404. |
| `shared/` | Authored safety rules and content that must behave identically on the client (offline stop) and the server (authoritative stop). Pure and isomorphic. |
| `frontend/assets/` | Original artwork and the fictional sample label used to try label scanning. |
| `scripts/` | Optional static packaging utility. Not shipped by the Render service. |
| `tests/` | `node:test` suites. Separate from the code so no test file can be served. |
| `.kiro/steering/` | Rules every agent change must follow. |
| `.kiro/specs/` | Requirements → design → tasks for the shipped workflow. |
| `.kiro/design/` | Diagrams and wire contracts, kept out of the code so they can be reviewed. |
| `.kiro/hooks/` | Automation that keeps checks, specs, and path lists aligned. |

## Frankenstein component map

The category thesis: five independent techniques are stitched into one workflow through a single portable case object.

| Component | Technique | Runs where | Trust level | Joins through |
| --- | --- | --- | --- | --- |
| Label identification | Tesseract.js OCR | browser | low: the user must verify the text | `identitySource` on the case |
| Observation interpretation | Groq LLM with strict JSON schema | cloud, via Node | untrusted: reduced to an action enum | `observations[].source = "groq"` |
| Safety rules | deterministic regex + precedence | browser **and** server | authoritative | `source = "safety-rule"`, sticky stop |
| Offline checks | authored catalog + service worker | browser | authoritative content | `checks[]` rebuilt from the catalog |
| Technician handoff | versioned JSON case + text summary | file download | records, not certified diagnoses | `wickworks-repair-case` v1 |

Repair path: **identify → observe → constrained AI decision → local safety stop → portable technician case**.

## Deploy topologies

| Mode | How | API reachability |
| --- | --- | --- |
| Render (primary) | `render.yaml`: one Node web service, region `virginia`, Node 22, `npm start`, `/healthz` | same origin, `runtime-config.js` = `"./"` |
| Local | `npm start` → http://localhost:4173 | same origin; `.env` loaded (non-production only) |

Limits: the request budget is per process and in memory (2 concurrent, 10 per minute). It resets on restart and is not authentication or a durable quota.
