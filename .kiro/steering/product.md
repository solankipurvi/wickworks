---
inclusion: always
---

# Product steering

## Product

WickWorks is a calm, safety-first repair helper for three small household appliance types: countertop drip/filter coffee makers, table fans, and countertop blenders. A virtual repair bot named Wick guides a user through one low-risk external check at a time, tracks progress, and escalates hazards. Wick is software only; it does not connect to, control, or physically repair appliances. Built-in, commercial, espresso, pod, and other unlisted types are out of scope.

Spec of record: `.kiro/specs/repair-guide/`. Contracts and diagrams: `.kiro/design/`.

## Experience principles

- Keep the experience approachable, readable, keyboard-accessible, and responsive.
- Explain uncertainty. Never imply that illustrative sample content is a verified manufacturer instruction.
- Make appliance selection and symptom-specific guidance easy to follow; keep sample model IDs fictional and scoped to their appliance type.
- Keep workflow actions authored and transparent; Groq may select only continue/clarify/stop; it must not claim to diagnose, control, or sense a physical appliance.
- Make the safest action the easiest action. Unknown models and symptoms must not receive invented repairs.
- Preserve user control: repair plans and manual links stay in local browser storage.
- Make every control show a clear result, error, disabled, or empty state.

## Safety constraints

- Do not instruct users to open appliance casings, touch wiring, or repair internal electrical components.
- For smoke, sparking, burning smells, damaged cords, water near electrical parts, or uncertain hazards, direct users to stop and seek qualified help.
- Do not recommend improvised cleaning mixtures or unverified chemicals.
- Never ask users to reach through a fan guard, operate a fan with a loose guard, touch blender blades, bypass an interlock, or run a suspected leaking appliance.
- Never describe sample catalog items as real products or their guides as real manufacturer manuals.

## Frankenstein direction

Join OCR identification, cloud observation interpretation, local safety constraints, offline checks, and human technician handoff through one portable repair case. Show the source and trust boundary of each piece. Imported notes are unverified and never define instructions. Preserve stopped outcomes across transfer. Keep this detail in an optional case disclosure rather than crowding the task UI.

## Honesty rules for project docs

- Describe only behavior that exists in code and is verified by a test or a recorded rehearsal.
- Do not claim Kiro session usage, user testing, or deployment status without evidence; see `.kiro/design/kiro-usage.md`.
