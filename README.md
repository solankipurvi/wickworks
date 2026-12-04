# WickWorks

A safety-first repair workflow that connects appliance-label recognition, cloud observation interpretation, local safety rules, offline checks, and technician handoff in one portable repair case.

Built for the **Kiroween 2026 Frankenstein category**. Wick is a virtual assistant: it does not sense, connect to, control, or physically repair appliances.

## Run locally

Requires **Node.js 20 or newer**. No npm dependencies or installation step are needed.

```sh
npm start
```

Open **http://localhost:4173**. To use another port:

```sh
PORT=4174 npm start
```

### Optional Groq configuration

Create a local `.env` file from the example if you do not already have one:

```sh
cp .env.example .env
```

Set `GROQ_API_KEY` to your own Groq API key and restart the server. Do not overwrite an existing configured `.env`. Secrets are ignored by Git and must stay out of browser code, recordings, and public repositories. For hosted environments, configure the secret through your hosting provider.

The provider is **Groq**, not xAI Grok. Without a key, authored checks remain available but cloud decisions do not.

## Use the app

1. Choose a coffee maker, table fan, or countertop blender.
2. Select a model, type its ID, or optionally scan a label. Verify scanned text before continuing.
3. Choose the symptom and start troubleshooting.
4. Work through the external checks. Confirming a check advances locally without calling Groq.
5. In **What do you notice?**, submit an observation to request an AI decision: continue with the next approved check, ask a predefined clarification, or stop.
6. Record whether the issue is fixed, still happening, or unsafe. Save the case to **Repair history**.
7. Download a technician summary or export the JSON case. Import a case through **Repair history → Import repair case** to continue in another browser.

### Supported fictional profiles

| Appliance | Model IDs |
| --- | --- |
| Drip coffee maker | CM-120, CM-240, CM-500 |
| Table fan | TF-210, TF-310, TF-520 |
| Countertop blender | BL-100, BL-220, BL-350 |

All profiles and checks are illustrative, not manufacturer-verified instructions. Unknown models do not unlock guessed repairs. Built-in, commercial, espresso, pod, and unlisted appliance types are out of scope.

## Safety and AI boundaries

- Never open casings, handle wiring, perform internal repairs, reach through fan guards, touch blender blades, or bypass interlocks.
- Stop for hazards or uncertainty. Unplug only if safe and seek qualified help.
- Groq receives the selected profile, approved checks, recorded progress, and recent observations. Its structured decision is validated by the server; it cannot introduce new repair instructions in the workflow.
- Local rules stop common hazard reports before a provider call. The detector is conservative and is not a comprehensive safety classifier.
- Invalid, truncated, or out-of-flow responses are rejected. Network and transient provider failures retry once with a 12-second timeout per attempt; rate limits do not automatically retry.
- Separate optional chat provides fallible explanations. Always confirm actions against the exact appliance's official manual.
- Imported notes are unverified. Check titles are rebuilt from the catalog, and recorded stop outcomes are preserved. Exported cases are records, not certified diagnoses.

## Privacy, offline behavior, and external services

| Feature | Data and network behavior |
| --- | --- |
| Repair history and manual links | Stored in this browser's localStorage; not automatically synced |
| Label OCR | Optional Tesseract.js downloaded from jsDelivr; image processing occurs in the browser; first-use library/language downloads require internet |
| Groq decisions/chat | Questions and relevant catalog context are sent through the Node server to Groq; avoid personal information |
| Offline checks | Public app shell and catalog are cached after an online visit; cloud decisions and external searches require internet |
| Case/summary exports | Files download to the user's device; nothing is automatically sent to a technician; label photos are not included |
| Appliance suggestions | Saved locally, with download/removal controls; not automatically sent to the team |
| Manual/resource search | Opens external searches; saved HTTPS links and repair providers are not verified by the app |

Provider availability and account quotas vary. Consult [Groq models](https://console.groq.com/docs/models), [rate limits](https://console.groq.com/docs/rate-limits), and [structured outputs](https://console.groq.com/docs/structured-outputs).

## Tests and rehearsal

```sh
npm test
node --check app.js
node --check server.js
```

The test suite covers category-scoped lookup, safety guidance, validated decisions, provider failure handling, and portable-case imports. It does not certify physical appliance safety.

Before recording or deploying, rehearse:

- All three appliance flows, an unknown model, and a model from the wrong category.
- A safe observation, a hazard observation, and an unavailable provider.
- Pause/resume, three completed checks, safety disclosure expansion, and footer separation.
- Save, update, reload, reopen, export, import into a fresh browser, and delete.
- Offline reload after an online visit, mobile layout, and keyboard focus.
- Private URLs such as `/.env`, `/server.js`, and `/.kiro/steering/product.md` return 404.

## Architecture

| File | Responsibility |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | Interface, workflow state, OCR, local storage, case display/export |
| `catalog.js` | Fictional profiles, symptoms, authored external checks |
| `decisions.js` | Groq decision requests, local hazard detection, action validation |
| `repair-case.js` | Versioned JSON case format and import validation |
| `server.js` | Public-file allowlist, API routes, credential loading, request budget |
| `sw.js`, `manifest.json` | Offline app shell and PWA metadata |
| `*.test.js` | Node test suites |
| `assets/` | Appliance/Wick artwork and sample labels |
| `.kiro/` | Project steering, requirements, design, and tasks |

The server limits AI work to two concurrent requests and ten requests per minute per process. These memory-based limits reset on restart and do not replace authentication, durable quotas, monitoring, or deployment hardening for unrestricted public traffic.

## Hackathon and demo

- [Frankenstein category thesis and component map](FRANKENSTEIN.md)
- [Timed demo script, recording checklist, and usability-study protocol](DEMO-REHEARSAL.md)
- [Official Kiroween rules](https://kiroween.devpost.com/rules)

The connected demonstration is **scan → observe → constrained AI decision → local safety stop → portable technician case**.

Keep `.kiro/` in the public source repository. Describe actual Kiro usage accurately: artifact files alone do not establish session evidence. Real first-time-user testing, the final video, public repository, and deployment must be completed and verified by the entrant; do not infer completion from this documentation. Category acceptance and prizes are not guaranteed.

## License and assets

Source is provided under the [MIT License](LICENSE). Appliance and Wick illustrations and the sample label are project assets, not photos of actual manufacturer products. Editable SVGs and sample PNGs are retained for the app and recording. Third-party services and downloaded libraries remain subject to their respective terms.
