# Repair guide spec

## Goal

Help a user choose one of three supported demo appliance types (countertop drip/filter coffee maker, table fan, or countertop blender), identify a matching fictional model, choose a symptom, follow low-risk external checks with a virtual repair-bot guide, and reach an official-manual or local repair-resource search without guessing about unknown devices.

## User stories

1. As a user, I can enter a model number or use the demo catalog so that I know whether the app has a matching demo profile.
2. As a user, I can choose coffee maker, table fan, or countertop blender before entering a model so lookup is scoped to the selected appliance type.
3. As a user, I can choose a symptom and follow one low-risk external check at a time with explicit safety boundaries.
4. As a user, I can tell the virtual repair bot that the issue is fixed, still happening, or unsafe, and save that outcome.
5. As a user with an unrecognized model, I am told that no repair steps are available and can search for the official manual.
6. As a user, I can save a repair guide locally, track checked steps and outcome, and remove it.
7. As a user, I can save a verified HTTPS manual link locally and open it later.
8. As a user, I can open a location-based repair-resource search without the app claiming that results are verified.
9. As a user, I can use the previously cached app shell while offline; network-dependent OCR and search are clearly identified.

## Acceptance criteria

- Model matching is case-insensitive and ignores spaces and punctuation.
- Supported machines are countertop drip/filter coffee makers, table fans, and countertop blenders; other appliance types are out of scope.
- Model lookup is scoped to the selected appliance type; a model from another category does not match.
- The app provides a clearly labeled sample coffee-maker model-label image for trying optional OCR.
- Unknown and empty model values never match a supported device.
- Unknown symptoms use the conservative general guide, not an arbitrary device-specific guide.
- Leak and electrical warning flows tell users not to run a test cycle or open the appliance; fan and blender guides protect guards, blades, and interlocks.
- The virtual repair bot is transparent that it is software and does not connect to, sense, or control appliances.
- Plan and manual link data persist locally and can be deleted or updated.
- External manual links must be HTTPS.
- OCR failure leaves manual model entry usable.
- The app remains usable at narrow mobile widths and with keyboard navigation.

## Explicit non-goals

- No claim of manufacturer endorsement or verified product manuals in the demo catalog.
- No internal electrical repair instructions, professional diagnosis, emergency response, or guarantee that a repair will work.
- No account, cloud sync, or server-side storage of photos or repair history.

## Observation decisions and handoff

- Users may submit an observation for the current fictional profile and symptom.
- The service may return only next incomplete authored check, predefined clarification, or stop.
- Hazard rules take precedence over provider availability. AI must never invent instructions or skip a safety check.
- Invalid or truncated provider results produce a visible unavailable state, never an inferred successful diagnosis.
- Users can download a technician summary of recorded checks, observations, and reported outcome.
- Claims of actual Kiro usage require session evidence; usability findings require real participant sessions.
