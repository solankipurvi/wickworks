# WickWorks — Frankenstein submission plan

## Category and product thesis

Chosen category: **Frankenstein**.

Pitch: **A physical appliance label, a cloud reasoning model, a strict local safety engine, and a human technician share one repair case.**

The useful tension is between systems with different trust and connectivity assumptions: private browser OCR interprets a physical label; a probabilistic cloud model interprets human observations; deterministic rules restrict what can become an action; an offline catalog continues when the cloud disappears; a portable case bridges back to a human technician. The result is continuity from identification to handoff, not five disconnected tools.

Official category definition: https://kiroween.devpost.com/rules . This is the intended fit, not a guarantee of organizer acceptance or a prize.

## What is implemented

| Component | Input | Output passed to the next component | Trust boundary |
| --- | --- | --- | --- |
| Browser OCR (optional Tesseract) | Uploaded label image | Model text, checked against appliance-scoped catalog | Photo stays in browser; OCR text needs user confirmation |
| Fictional model catalog | Model ID and appliance | Bounded traits and symptom-specific authored checks | No guessed manufacturer instructions |
| Groq decision service | Profile, symptom checks, recent observations, completion state | Next approved check, authored clarification, or stop | JSON validated; skipped checks and generated instructions rejected |
| Local safety rules | Current and recent observation text | Immediate stop for common hazard language | Works without a provider call; not a comprehensive hazard detector |
| Offline app and repair log | Public cached assets and browser-local case | Continued authored checks and recorded progress | First use requires internet; AI and first OCR download require network |
| Portable case and technician summary | Recorded evidence, decisions, checks, outcome | JSON case for another browser; text handoff for a person | Imported notes unverified; catalog rebuilds check titles; no automatic technician transmission |

The current profiles are fictional. Manual links are user supplied, not verified or fetched by the service. The app does not sense or control an appliance. Cases do not contain label photos. Separate generative chat is not the workflow safety engine.

## Demo: show the stitching, not a feature tour

Keep the final recording below three minutes.

1. **0:00–0:20 — Problem and identity.** “People have a label, a vague symptom, and no repair history. WickWorks turns them into one case.” Choose coffee maker, scan the sample CM-120 label and visibly verify the result. Rehearse OCR ahead of recording; if it fails, show the honest manual-entry fallback.
2. **0:20–0:50 — Join observations to context.** Select a symptom and submit a clear fictional observation. Show a real Groq recommendation and its entry in **Your repair case**.
3. **0:50–1:15 — Human confirmation.** Complete a check. Show that advancing uses the local catalog, not another automatic AI call.
4. **1:15–1:40 — Disagreement is useful.** Describe a burning smell in the fictional scenario. Show the immediate local safety stop and its different source in the case. Do not create a real hazard.
5. **1:40–2:05 — Transfer to a person.** Save, export the repair case, and download the technician summary. Import the JSON in a fresh browser context, open it, and show the stopped outcome and unverified notes survive the transfer.
6. **2:05–2:25 — Connectivity boundary.** After an online visit, show cached catalog access offline. Be explicit that cloud decisions are unavailable, not simulated.
7. **2:25–2:55 — Actual Kiro evidence.** Show real spec/steering use, a concrete implementation decision, and passing tests. Distinguish actual Kiro sessions from other tools. Close with the integrated benefit.

## Remaining submission work

- Actual Kiro session evidence must be collected by the entrant. Existing `.kiro` files alone do not prove usage.
- Three real first-time-user sessions remain pending. Use the protocol in DEMO-REHEARSAL.md; do not report automated tests as human feedback.
- Record and publish the demo; create the public repository and working hosted app, if not already done separately.
- Add durable usage control/monitoring for a public AI deployment; current quotas are per process.
- Verify current event rules, eligibility dates, required licenses, and links before submitting.
