---
inclusion: fileMatch
fileMatchPattern: ["shared/**", "backend/**", "frontend/app.js", "frontend/api-client.js"]
---

# Safety boundaries (loaded when editing safety-relevant code)

## Precedence order for an observation

1. `frontend/api-client.js`: `stopped`, `hazardDetected(question)`, or any history note with `action === "stop"` or a hazard → local stop, **no network**.
2. `backend/server.js` `/api/decision`: same checks again (the client is untrusted) → `{action:"stop", source:"safety-rule"}`.
3. All checks completed → `{action:"stop", source:"catalog"}`.
4. No `GROQ_API_KEY` → 503; budget exceeded → 429.
5. Groq → `validateDecision` → `{source:"groq"}`. Anything outside continue-next / known clarify / stop is rejected.

Do not reorder these. A hazard must stop even when the provider is down or unconfigured.

## Never generate or allow

- Opening casings, wiring or internal electrical work, bypassing interlocks.
- Reaching through or removing a fan guard; running a fan with a loose guard.
- Touching blender blades; running a leaking or wet appliance; test cycles after a leak.
- Improvised cleaning chemicals.
- Model-specific advice for unknown models; skipping or repeating checks out of order.

## Change rules

- `hazardDetected` may only get **stricter** unless the user explicitly approves loosening it. Add a case to `tests/decisions.test.js` for every new pattern.
- `STOP_MESSAGE` and `CLARIFICATIONS` text changes require re-reading `product.md` safety constraints.
- `validateDecision` must keep: stop always allowed; clarify only for keys in `CLARIFICATIONS`; continue only to the first incomplete index.
- `decodeCase` must keep: checks rebuilt from the catalog, stop outcome preserved as `"Needs a technician"`, imported observations marked `source: "imported-unverified"`.
- Imported notes never define instructions. Provider text never reaches the workflow UI.
