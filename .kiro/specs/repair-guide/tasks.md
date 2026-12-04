# Tasks: WickWorks repair-case workflow

Rules: finish tasks in order within a section. Tick a box only after running its **Verify** step, and note the result. Each task names the requirement IDs from `requirements.md` that it covers.

## Done (history)

- [x] Responsive, accessible shell; three fictional appliance catalogs with scoped symptoms and authored guides (R1.1–R1.4, R2.1–R2.4)
- [x] Model entry, unknown-model handling, optional in-browser OCR, and sample label assets (R1.4–R1.6)
- [x] Local repair log, checklists, outcomes, HTTPS manual links, and deletion (R6.1)
- [x] Offline app-shell cache and external repair-resource search (R7.1–R7.2)
- [x] Server-validated continue/clarify/stop with authored messages (R3.1–R3.4)
- [x] Network failures, Groq 429, invalid JSON, truncated output, and skipped checks handled (R5.3–R5.5)
- [x] Observation UI and technician summary download (R6.2)
- [x] Provenance (`identitySource`), decision source history, and observation persistence (R1.7)
- [x] Versioned case export/import that rebuilds from the catalog, keeps stops, and marks notes unverified (R6.3–R6.6)
- [x] Pages build with public allowlist and HTTPS `API_BASE_URL` validation (R7.3–R7.4)
- [x] Render blueprint, `/healthz`, and SIGTERM shutdown (R8.4–R8.5)
- [x] Restructure into `frontend/`, `backend/`, `shared/`, `tests/`: imports, server roots and allowlist, `APP_SHELL` paths, `publicFiles`, `npm start` and `check`, README architecture table
  - Verified: `npm run check` passes; `npm test` 23/23 pass, including `/shared/catalog.js` → 200 and `/backend/server.js`, `/.env`, `/render.yaml` → 404
- [x] Remove internal demo wording from the interface; retain clear wording that model profiles and repair checks are illustrative and not manufacturer-verified.
  - Verified: `rg -n -i "demo" frontend/index.html frontend/app.js shared/catalog.js` finds only internal asset/DOM identifiers; all visible copy avoids “demo”.

## 1. Finish restructure

- [x] 1.1 Bump `CACHE_NAME` in `frontend/sw.js` (`wickworks-v15` → `wickworks-v16`). `APP_SHELL` paths changed under the same cache name, so stale entries such as `./catalog.js` survive in old clients. (R7.1)
  - Verify: `grep -n CACHE_NAME frontend/sw.js` shows v16. Then in the browser: online visit → DevTools Application shows only `wickworks-v16` → go offline → reload works.
- [x] 1.2 Add `frontend/sw.js` and `frontend/runtime-config.js` to the `check` script in `package.json`. (R7)
  - Verify: `npm run check` lists both files and exits 0.
- [ ] 1.3 Redeploy to Render and confirm the new layout is live. (R8)
  - Verify: `curl -s https://wickworks.onrender.com/healthz` returns `{"status":"ok",...}`. `curl -sI .../shared/catalog.js` returns 200. `curl -sI .../.env`, `.../backend/server.js` and `.../.kiro/steering/product.md` each return 404.

## 2. Quality gaps (untested requirements)

Add tests to existing files using `node:test`, with no real network. Spawn the server the way `tests/server.test.js` does, with `GROQ_API_KEY: ''`.

- [ ] 2.1 `/api/decision` routing in `tests/server.test.js`: hazard → stop `safety-rule`; history stop → stop; all steps completed → stop `catalog`; no key → 503; unknown model → 400; duplicate `completed` → 400; body >16 KB → 400. (R3.6, R4.1, R4.2, R5.1, R8.2)
  - Verify: `npm test` passes, and each new assertion fails when its branch is commented out.
- [ ] 2.2 CORS: a foreign `Origin` gets 403; an origin listed in `ALLOWED_ORIGINS` passes and gets `Access-Control-Allow-Origin`. (R8.3)
  - Verify: `npm test`.
- [ ] 2.3 `/api/ask-wick` hazard question → fixed safety answer, `model: "Safety rule · no AI call"`. The server needs a non-empty dummy key, but that path never calls the network. (R4.4)
  - Verify: `npm test`.
- [ ] 2.4 Test the local short-circuit in `apiRequest("decision")`: it returns stop and never calls `fetch`. (R4.1, R7.5) A plain Node import of `frontend/api-client.js` fails, because its `./shared/safety.js` path exists only through the server's `/shared/` mapping and the `dist/shared/` copy. Test against the built output instead: run `npm run build`, then import `dist/api-client.js`. That file resolves `./shared/safety.js`, and `dist/runtime-config.js` sets `API_BASE_URL = null`.
  - Verify: `npm test` passes. A spy on `globalThis.fetch` shows zero calls for hazard input, and the non-hazard path throws "not connected".
- [ ] 2.5 After each task, update the matching rows in the Traceability table of `requirements.md` from "untested" to the test file.
  - Verify: no row still says "untested" unless it covers UI-only behavior.

## 3. Manual rehearsal (UI-only requirements)

- [ ] 3.1 Run the README rehearsal list on the Render URL: all three appliances; unknown and wrong-category model; OCR sample label and OCR failure; safe, hazard, and provider-down observations; save → reload → reopen → export → import in a fresh browser → delete; offline reload; mobile width; keyboard only. (R1.5–R1.7, R2.5, R4.3, R6.1, R6.2, R6.7, R7.1)
  - Verify: record date, browser, and pass/fail per item in `.kiro/design/kiro-usage.md` → Rehearsal log.

## 4. Human-only (cannot be produced by an agent)

- [ ] 4.1 Run three real first-time-user sessions and record findings, without inventing any.
- [ ] 4.2 Record and publish a demo video under three minutes showing: scan → observe → constrained AI decision → local safety stop → portable case.
- [ ] 4.3 Add the public repository and deployment URLs to the hackathon submission.
- [ ] 4.4 Fill in `.kiro/design/kiro-usage.md` from real Kiro sessions only.
- [x] 4.5 Keep the README focused on the maintained product documentation; the deleted rehearsal and category notes are not required by the app.
- [ ] 4.6 Replace demo catalog entries only with permission-cleared, correctly attributed manual content, or keep them clearly fictional.
