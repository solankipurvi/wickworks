# Implementation checklist

- [x] Build the responsive, accessible repair-guide shell and navigation.
- [x] Add an illustrative catalog and bounded symptom guides for coffee makers, table fans, and blenders.
- [x] Add a four-step appliance/model/symptom/guide flow and interactive virtual repair-bot outcomes.
- [x] Support model entry, unknown-model handling, and optional in-browser label OCR.
- [x] Add original appliance and repair-bot illustrations plus a raster sample model-label image for the OCR demo.
- [x] Add safety-first checks, source caveats, and HTTPS manual-link saving.
- [x] Add local repair-log persistence, checklists, status updates, and deletion.
- [x] Add external repair-resource search and offline app-shell fallback.
- [x] Cache the local app shell for repeat offline access.
- [x] Add focused category-scoped model matching and safety tests for the three appliance types.
- [ ] Verify manual sources and replace demo entries only with permission-cleared, correctly attributed content.
- [ ] Deploy the app and add the public GitHub repository URL to the hackathon submission.
- [ ] Record and publish a sub-three-minute end-to-end demo video.

## Observation decision work

- [x] Add server-validated continue/clarify/stop actions with authored messages.
- [x] Handle network failures, provider 429, invalid JSON, truncated outputs, and skipped checks.
- [x] Add observation UI and technician summary download from workflow/history.
- [x] Verify one live TF-310 scenario and local stuck-control stop.
- [x] Add decision tests; 15 tests pass across catalog and decisions.
- [ ] Conduct three real first-time-user sessions using DEMO-REHEARSAL.md.
- [ ] Collect actual Kiro session evidence; artifact files alone are insufficient.
- [ ] Record and review the final demo video and publish submission links.


## Frankenstein integration

- [x] Add model identification provenance and decision-source history.
- [x] Persist and restore observations with a saved repair.
- [x] Include recent observations in constrained AI decision context.
- [x] Export/import versioned repair cases with validated catalog reconstruction.
- [x] Preserve stop outcomes and mark imported notes unverified.
- [x] Document the chosen Frankenstein category and connected-case demo.
