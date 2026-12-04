# WickWorks

**Live app:** https://wickworks.onrender.com · **Health check:** https://wickworks.onrender.com/healthz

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

## Publish the frontend on GitHub Pages

GitHub Pages serves static files; it cannot run the Node/Groq backend. The frontend supports both project URLs such as `/wickworks/` and root/custom-domain hosting. All original frontend features remain: selection, OCR, authored checks, history, import/export, suggestions, and offline caching. Live Groq decisions and chat require a separately hosted Node service. Common-hazard stopping also runs in the browser, including static/offline mode.

### Build and deploy

```sh
npm test
npm run check
npm run build
```

The generated `dist/` contains only public app files. Never upload the full working directory or `.env` as a Pages artifact. `dist/` is ignored by Git and rebuilt by CI.

1. In GitHub repository **Settings → Pages**, select **GitHub Actions** as the publishing source.
2. Commit and push these changes to `main`. `.github/workflows/pages.yml` runs checks/tests and builds on push. If choosing Pages instead of Render, run it manually from the Actions tab to deploy `dist/` after enabling Pages.
3. The expected project URL is `https://solankipurvi.github.io/wickworks/`; confirm the actual URL in the deployment output. Adding the workflow does not itself mean the site has been published.

### Keep cloud AI enabled

Host the existing Node app on a Node-compatible host using `npm start`. Set these **backend** environment variables there:

```text
GROQ_API_KEY=<your secret, server-side only>
ALLOWED_ORIGINS=https://solankipurvi.github.io
PORT=<provided by your host, if needed>
```

In the GitHub repository's **Settings → Secrets and variables → Actions → Variables**, set the public repository variable:

```text
API_BASE_URL=https://your-node-service.example/
```

Use the service root, not `/api/decision`. A service prefix such as `https://example.com/wickworks-service/` is supported if your reverse proxy routes its `api/*` paths to the Node service. Re-run the Pages workflow after changing the variable. The value is public and must never contain credentials or API keys. For a custom frontend domain, also allow its exact origin on the backend.

With no `API_BASE_URL`, the Pages build intentionally disables cloud calls and explains that the service is not connected. Local checks and hazard stopping continue. Local `npm start` retains same-origin API calls through the checked-in `runtime-config.js`. Neither CORS nor in-process budgets replace durable abuse controls for a public backend.

To build a configured frontend locally:

```sh
API_BASE_URL=https://your-node-service.example/ npm run build
```

### Pages validation

Test the generated site under a repository subpath, not just `/`: artwork, dropdowns, three checks, save/reopen, case transfer, sample OCR, and offline reload after a first online visit. Verify cloud calls from the frontend origin, allowed preflight requests, and rejection of other origins. The build tests check the public allowlist, relative URLs, and rejection of unsafe/credential-bearing service URLs.

## Deploy the complete app on Render

Render **Web Service** hosting runs the UI and Groq API together at one HTTPS origin. Unlike Pages, no separate `API_BASE_URL` is needed. Keep the checked-in `runtime-config.js`; do not use the Pages `dist/` folder as the service root.

`render.yaml` defines a Node web service in **Virginia** (`region: virginia`), Render's region identifier for this location, rather than the AWS identifier `us-east-1`. Region is selected when creating the service. The template uses the free plan; review the plan and limits in your account before provisioning.

1. Push the repository changes to GitHub.
2. In Render, choose **New → Blueprint** and connect `solankipurvi/wickworks`.
3. Review the `wickworks` Web Service, Virginia region, and selected plan.
4. Enter `GROQ_API_KEY` in Render's secret prompt. It is not included in `render.yaml`.
5. Deploy. The build runs `npm run check && npm test`; start command is `npm start`.
6. Verify `/healthz`, then rehearse model selection, observations, local stop, save/reopen, and downloads at the assigned Render URL.

For manual Web Service setup, use the same region, Node 22, commands, and `/healthz` health-check path. Render supplies `PORT`; the server binds `0.0.0.0` and uses that port. Set `NODE_ENV=production` and the Groq secret. In production, local `.env` files are not loaded. Browser storage remains local to each visitor and origin, so local-development repair history does not automatically appear on the Render URL.

The health check does not call Groq or reveal credential status. SIGTERM handling allows active connections to finish during instance replacement, with a bounded shutdown timeout. Live AI still depends on provider quotas. Review Render's free-service idle/cold-start limits before a timed demo; paid plans incur charges and are not selected automatically here.

For API-assisted deployment, keep a Render management key in an ignored local file such as `.env.render.local` as `RENDER_API_KEY`, never in chat or tracked source. A Render management key and the runtime Groq key are separate credentials. Configuration readiness does not mean a service has been provisioned.

Render references: [web services](https://render.com/docs/web-services), [Blueprint specification](https://render.com/docs/blueprint-spec).
