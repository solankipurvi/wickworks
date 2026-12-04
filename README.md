# WickWorks

**Live app:** [wickworks.onrender.com](https://wickworks.onrender.com) · **Health endpoint:** [wickworks.onrender.com/healthz](https://wickworks.onrender.com/healthz)

WickWorks helps people work through a few cautious external checks for a small household appliance, record what they observed, and prepare a summary for a technician. Wick is a virtual guide. The app does not connect to, sense, control, or physically repair appliances.

The catalog contains fictional profiles for drip coffee makers, table fans, and countertop blenders. Those profiles and checks are illustrative and are not verified against a manufacturer’s instructions. Unknown models do not receive guessed repair steps.

## Contents

- [How the system fits together](#how-the-system-fits-together)
- [What a user does](#what-a-user-does)
- [Safety and AI boundaries](#safety-and-ai-boundaries)
- [Data, privacy, and offline use](#data-privacy-and-offline-use)
- [Run locally](#run-locally)
- [Validate changes](#validate-changes)
- [Deploy on Render](#deploy-on-render)
- [Repository layout](#repository-layout)
- [Kiro project files](#kiro-project-files)
- [Known limits](#known-limits)

## How the system fits together

```mermaid
flowchart LR
  subgraph Browser[User's browser]
    UI[frontend/app.js<br/>workflow and Wick UI]
    API[frontend/api-client.js<br/>local hazard check]
    SW[frontend/sw.js<br/>app shell cache]
    Shared[shared modules<br/>catalog · safety · repair case]
    Store[(localStorage<br/>history · links · suggestions)]
    OCR[Tesseract.js<br/>loaded from jsDelivr]
    UI --> API
    UI --> Shared
    API --> Shared
    UI <--> Store
    SW -. caches public app files .-> UI
    UI -. optional label scan .-> OCR
  end

  subgraph Render[Render Node Web Service]
    Server[backend/server.js<br/>static allowlist · API · CORS · request budget]
    Decisions[backend/decisions.js<br/>provider call · decision validation]
    Secret[(GROQ_API_KEY<br/>Render environment)]
    Server --> Decisions
    Secret -. server only .-> Server
  end

  Groq[Groq API<br/>structured action selection]
  API -- "same-origin HTTPS requests" --> Server
  Decisions -- "approved context + strict JSON schema" --> Groq
  Groq -- "continue · clarify · stop" --> Decisions
  Decisions -- "validated action and authored text" --> API
```

The browser and server share the same catalog and safety modules. The browser checks hazards before sending a decision request; the server checks again before any provider call. Groq receives only the selected fictional profile, approved checks, progress, and recent observations. The server validates the response and maps it back to authored catalog text before the browser displays it.

The server exposes only the app files, the three shared browser modules, and images through an explicit allowlist. Backend source, `.env`, tests, and `.kiro/` artifacts are not public routes. Render runs the browser app and API on one origin, so the deployed frontend uses same-origin requests.

## What a user does

1. Choose a drip coffee maker, table fan, or countertop blender.
2. Select one of the listed fictional model profiles, enter a model ID, or scan a label. OCR text must be checked by the user.
3. Pick a symptom and follow the listed external checks one at a time.
4. Optionally describe an observation. Wick can select the next authored check, ask one predefined clarification, or stop.
5. Record the outcome and save the case in local repair history.
6. Download a technician summary or a versioned JSON case. The JSON can be imported in another browser; imported notes are marked unverified and check instructions are rebuilt from the catalog.

### Fictional profiles

| Appliance | Model IDs |
| --- | --- |
| Drip coffee maker | CM-120, CM-240, CM-500 |
| Table fan | TF-210, TF-310, TF-520 |
| Countertop blender | BL-100, BL-220, BL-350 |

Models are scoped to their appliance type. An unknown or mismatched model does not unlock repair guidance. Built-in, commercial, espresso, pod, and other unlisted appliances are out of scope.

## Safety and AI boundaries

- Guidance is limited to low-risk external checks. The app never instructs users to open a casing, work on wiring, perform internal repairs, reach through a fan guard, touch blender blades, or bypass an interlock.
- Stop using an appliance if there is smoke, sparking, a burning smell, a damaged cord, water near electrical parts, or uncertainty. Unplug only if safe and seek qualified help.
- The local hazard rule runs before the network request, and the server repeats the check before contacting Groq. A stop is preserved in the repair record.
- Groq may return only a structured decision: continue with the next incomplete authored check, ask a predefined clarification, or stop. The server rejects malformed, truncated, skipped, or otherwise unapproved responses.
- Confirm all advice against the official manual for the exact appliance. Wick is not a diagnostic device, a certified technician, or an emergency service.

## Data, privacy, and offline use

| Feature | Behavior |
| --- | --- |
| Repair history, manual links, suggestions | Stored in the current browser’s `localStorage`; not synced to a server |
| Label scan | Optional Tesseract.js and language data load from jsDelivr; image processing runs in the browser |
| Groq decision or chat | The current question and limited workflow context go through the Node service to Groq; do not enter personal information |
| Offline app shell | The service worker caches public interface files and shared catalog/safety code after an online visit |
| Cloud and external links | Groq, OCR’s first-use downloads, manual searches, and repair-resource searches need an internet connection |
| Exports | Downloaded to the user’s device; photos and API credentials are not included |

The app does not automatically send repair cases or appliance suggestions to the project team. Search results, saved manual links, and repair providers are not verified by WickWorks.

## Run locally

Requires **Node.js 20 or newer**. No npm packages are required.

```sh
npm start
```

Open [http://localhost:4173](http://localhost:4173). The server uses the Render-provided `PORT` when present; locally it defaults to `4173`.

To enable Groq locally, copy `.env.example` to `.env`, set `GROQ_API_KEY`, and restart the server. Do not overwrite an existing configured `.env`. The server loads this file only outside production. The provider is **Groq**, not xAI Grok. Without a key, local checks and safety stops remain available, but cloud decisions are unavailable.

## Validate changes

```sh
npm run check
npm test
```

The tests cover model scoping, authored guide constraints, decision validation, provider retry and malformed-response handling, case import validation, the public-file boundary, `/healthz`, and Render-style startup/shutdown. They do not certify physical appliance safety or replace first-time-user testing.

## Deploy on Render

The repository includes [`render.yaml`](render.yaml) for a Node Web Service. It serves the frontend and API from the same HTTPS origin.

1. Connect the repository `solankipurvi/wickworks` to Render as a Blueprint.
2. Review the service name, Virginia region, and plan before creating it.
3. Set `GROQ_API_KEY` as a Render secret; the key is intentionally absent from `render.yaml` and source control.
4. Deploy. The build runs `npm run check && npm test`; the start command is `npm start`.
5. Verify the service at `/healthz`. That endpoint returns `200` for both `GET` and `HEAD`, does not call Groq, and does not reveal whether the key is configured.

Render supplies `PORT`; the Node server binds to `0.0.0.0`. Set `NODE_ENV=production` in the hosting environment. Local `.env` files are not loaded in production. Browser history from localhost is separate from history saved at the Render origin.

`render.yaml` uses Render’s `virginia` region identifier and the free plan. Review the current plan limits in Render before a timed presentation; free services may sleep and take time to wake. The server’s in-memory limit of two active AI requests and ten requests per minute is per process, resets on restart, and is not authentication or durable abuse protection.

## Repository layout

```text
frontend/          Browser interface, PWA files, and artwork
backend/           Node HTTP server and Groq decision handling
shared/            Catalog, safety rules, and repair-case format
tests/             Node built-in test suites
scripts/           Optional public-only static build utility
.kiro/             Product steering, specs, design notes, and hooks
render.yaml        Render Web Service configuration
```

### Request and decision flow

| Stage | Work performed | Trust boundary |
| --- | --- | --- |
| Observation entered | Browser checks common hazards locally | No request is made for locally detected hazards |
| Request accepted | Server validates appliance, model, symptom, progress, origin, size, and request budget | User input is untrusted |
| AI interpretation | Groq receives the allowed profile, guide, completed indices, recent notes, and current observation | Provider output is untrusted structured data |
| Decision validated | `backend/decisions.js` restricts output to the next authored check, a predefined clarification, or a stop | No generated repair instructions enter the guide |
| Case saved/exported | Browser saves locally; exports contain profile IDs, progress, notes, and outcome | Records are not certified diagnoses; imported notes are unverified |

### HTTP endpoints

| Method and path | Purpose |
| --- | --- |
| `GET /healthz`, `HEAD /healthz` | Headless service availability check for UptimeRobot or Render |
| `GET /api/models` | Return the supported active Groq model choices when configured |
| `POST /api/decision` | Interpret an observation as a bounded workflow action |
| `POST /api/ask-wick` | Optional explanation chat; answers are fallible and do not change guide steps |
| `GET /` and allowlisted static paths | Serve the browser app, shared modules, PWA shell, and artwork |

## Kiro project files

- `.kiro/steering/` defines product, architecture, safety, coding, and stack constraints.
- `.kiro/specs/repair-guide/` holds the workflow requirements, design, traceability, and unfinished tasks.
- `.kiro/design/` contains the architecture diagram, API/UX contracts, and a Kiro usage evidence template.
- `.kiro/hooks/` contains local automation for checks, secret protection, safety review, and keeping the spec aligned with source changes.

The usage log is intentionally a template. Kiro files in the repository are not evidence by themselves that a particular Kiro feature was used; record only real sessions and verifiable outcomes there.

## Known limits

- The profiles and checks are fictional and are not based on verified manufacturer manuals.
- The hazard detector is a conservative text rule, not a complete safety classifier.
- Browser storage is per browser and origin; there is no account, cloud sync, or server-side repair history.
- OCR depends on a third-party CDN and language downloads.
- The process-local request budget does not provide durable rate limiting, authentication, monitoring, or protection against unrestricted public traffic.
- A successful app health check does not guarantee Groq availability or quota.

## License

Source is provided under the [MIT License](LICENSE). Appliance artwork and sample labels are illustrative project assets, not photographs or labels from actual manufacturer products. Third-party services and downloaded libraries remain subject to their respective terms.
