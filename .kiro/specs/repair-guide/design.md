# Design: repair guide

## Architecture

- `index.html` provides accessible, semantic screens and form controls.
- `styles.css` defines the responsive dark, lantern-inspired visual system.
- `catalog.js` owns the three illustrative appliance catalogs, appliance-scoped symptoms, and bounded guide content.
- `app.js` connects appliance/model selection, the interactive virtual repair bot, optional client-side OCR, local repair log, manual links, and external search actions.
- `sw.js` caches the local app shell; it does not cache or proxy external manual, OCR, or map results.
- `server.js` serves public files and proxies bounded Groq requests without runtime packages.

## Data and trust boundaries

- Device records are demonstration profiles, not product claims.
- The scope is limited to countertop drip/filter coffee makers, table fans, and countertop blenders.
- A model lookup must match a supported identifier within the selected appliance type. Unknown input gets no guessed repair guide.
- Guide content is authored demo guidance, not manufacturer-sourced instructions.
- Wick uses Groq to select a requested catalog step, validated on the server. The workflow renders authored instructions only; separate optional chat generates fallible explanations; no physical robotics or appliance-control integration is present.
- Manual links are HTTPS-only and are saved in local storage only after the user supplies them.
- Repair history and manual links remain in browser local storage.
- OCR runs client-side; the OCR library and language data are downloaded from a CDN on first use.
- Repair-resource search opens an external OpenStreetMap query; search results are not verified by this app.

## Interaction states

- Identify: empty, supported model, unsupported model, photo scanning, OCR success, OCR no-match, OCR failure.
- Guide: choose symptom, show relevant safe steps, expand/collapse, mark a check, tell Wick whether it is fixed/still happening/unsafe, and save the outcome to the local log.
- Local log: empty, saved plan, update checklist, update outcome, delete plan.
- Connectivity: API failures show fallback guidance; cached app shell remains available offline after a successful visit.

## Safety UX

Use explicit stop language near the guide steps, never hide warnings in a footer. The leak guides tell users not to run a wet appliance. Fan guidance never asks users to reach through a guard; blender guidance never asks users to touch blades or bypass an interlock. Unknown symptoms use the conservative general guide. Do not generate or imply model-specific advice from a model number alone.

## Static deployment

`npm run build` generates a public-only `dist/` for GitHub Pages. `api-client.js` centralizes service calls; `runtime-config.js` holds only a public backend URL. Shared `safety.js` supports hazard stops without the backend. CORS uses an explicit origin allowlist for separately hosted Node services. Relative assets, manifest scope, and service-worker resources support repository subpaths. CI checks, tests, and builds before deployment.
