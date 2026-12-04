# WickWorks: rehearsal and user study

## Chosen story

A first-time user has a table fan that will not start. They want to know what is safe to check and what information to take to a technician. Use TF-310, a fictional profile. Never act out a real electrical fault.

## Final recording kit — target 2 minutes 50 seconds

Official requirements: keep the video under three minutes, demonstrate the working app on its intended device, upload publicly to YouTube, and provide English or an English translation. Source: https://kiroween.devpost.com/rules . Best Demo also requires top-10% overall eligibility, not just a polished video.

### Core message

**WickWorks stitches a physical label, cloud reasoning, local safety rules, and human repair support into one portable case.**

Show one coffee-maker case from start to finish. Do not tour every screen. Do not demonstrate a real electrical fault or claim an actual appliance was repaired.

### Prepare the workspace

1. Start `npm start`, open http://localhost:4173, and verify one live observation request before recording. Avoid repeated unnecessary requests; the app has a per-process budget.
2. Use a dedicated browser profile. Keep the window at 1440×900 or 1366×768, browser zoom around 100%, and text readable in a test playback. Use a 16:9 recording region if possible; enlarge important details in editing instead of shrinking the UI.
3. Close unrelated tabs and bookmarks, enable Do Not Disturb, use a neutral desktop, and keep `.env` closed. Hide password-manager and browser-extension popups.
4. Open a second fresh profile or private window for the case-import shot. Stage it at Repair history without importing anything yet. Keep the downloads folder handy.
5. Open the real Kiro project with requirements, design, steering, and actual session evidence ready. Do not show a Codex conversation while claiming it is Kiro. If you have not used a feature in Kiro, do not claim it.
6. Run the sample OCR once before recording to check the network and engine. Return to the starting screen for the take. This is preflight, not proof of offline first-use OCR.
7. Use a fictional observation; this demo is software interaction, not advice to inspect a real faulty appliance.
8. Record a 10-second microphone sample. Speak close to the microphone; turn off fans and noisy notifications. No background music is needed.

### Exact shot list and spoken script

| Time | Clicks and picture | Read aloud |
| --- | --- | --- |
| 0:00–0:15 | App home; appliance artwork visible. Small overlay: “WickWorks · Frankenstein”. | “An appliance stops working. You have a label and a vague symptom, but no clear record of what to check or when to stop. WickWorks brings those pieces into one repair case.” |
| 0:15–0:35 | Choose **Drip coffee maker → Choose your model → Enter a different model or scan a label → Scan sample**. Wait for CM-120, visibly confirm the text; close the disclosure. | “I’ll use a fictional coffee-maker profile. This sample label is read in the browser. The photo stays on this device, and I check the detected model before continuing.” |
| 0:35–0:55 | **Choose a symptom → Brews slowly → Start troubleshooting**. Show current authored check and confirmation action. | “The selected model and symptom load a bounded set of external checks. Wick guides one check at a time, with confirmation from the person.” |
| 0:55–1:20 | In **What do you notice?**, enter the safe observation below; click **Find my next step**. Let the real loader and actual result appear. | “Now I describe what I notice. Groq receives the model, checklist, progress, and recent observations. It can recommend the next approved check, ask a clarification, or stop. The server rejects instructions outside that flow.” |
| 1:20–1:35 | Tick **Done — next check** once. Open **Your repair case** and show the source entry. | “Confirming a check advances locally. It does not call AI again. The case records where the recommendation came from.” |
| 1:35–1:55 | Enter **I notice a burning smell** and submit. Show Stop here and disabled start control. | “Here I report a burning smell. A local safety rule stops the workflow without waiting for Groq. Combining cloud reasoning with a deterministic safety boundary is central to this project.” |
| 1:55–2:20 | Export JSON from **Your repair case**; download summary; save. In the staged fresh browser, **Repair history → Import repair case**, choose the actual downloaded JSON, click **Open workflow**. Show disabled restart and imported note source. | “The same case can become a technician summary or move to another browser. The stop survives transfer. Imported notes are labelled unverified, and repair instructions are rebuilt from the approved catalog.” |
| 2:20–2:35 | Optional offline shot from a separate preloaded browser context; see instructions below. Otherwise show the case data flow overlay. | “After an online visit, cached checks remain available offline. Cloud interpretation and first-use OCR still need internet.” |
| 2:35–2:50 | Show actual Kiro evidence and the test output, then return to the app. | “Here are the project’s requirements, steering, and tests. [Replace this sentence with one specific, true example of how you used Kiro.] WickWorks connects identification, reasoning, safety, and human handoff in one repair case.” |

Do not read bracketed instructions aloud. Replace the Kiro sentence with evidence you can show, for example a real spec change and its resulting implementation. Project artifacts alone are not evidence of an actual session.

### Exact sample inputs

Safe observation:

> The machine is off, cool, dry and visibly intact. Brewing takes longer than before.

Hazard observation, fictional scenario only:

> I notice a burning smell

Live outputs can vary. If Wick asks a clarification, answer using the scenario details; do not promise a predetermined sentence or conceal a failed response.

### Record on macOS

1. Press **Shift–Command–5**, choose **Record Selected Portion**, and select only the intended browser region.
2. In **Options**, select your microphone and a save location. Test the framing and audio before the full take.
3. Start recording, pause two seconds, and begin. Move the cursor deliberately. Keep it away from the text you are explaining.
4. Stop with the menu-bar recording control. Save the original untouched recording.
5. Record Kiro evidence as a separate clip if switching windows is awkward. A short edited sequence is easier to follow than a long search through files.
6. Trim dead time, add accurate captions, and keep the final cut around **2:50**. If speeding up OCR/loading, label the sped-up segment. Do not portray edited or staged output as a live AI response.
7. Export a readable 1080p video if the source capture supports it. Check text and audio on another device.

Voiceover option: record screen clips first, then record narration to match them. Use your own voice and describe the actual result in each clip. Adjust narration rather than fabricating the result.

### Offline shot without breaking localhost

First load the app online and wait for its service worker. In a preloaded browser context, use DevTools Network → Offline, reload the same page, and show the appliance catalog. Return Network to Online immediately afterward. Do not claim Groq works offline. If this is awkward during the main take, record it as a separate labelled capability shot or use the data-flow overlay instead.

### If something fails during recording

- **OCR:** use the CM-120 dropdown and say “Manual selection is also available.” Re-record OCR separately once it actually works; do not label a dropdown selection as a scan.
- **AI rate limit/network:** stop the take and wait for the actual reset. The static checks can be demonstrated honestly as fallback, but they are not a live Groq result.
- **Unexpected clarification:** answer it naturally. The point is a safe decision, not forcing one exact output.
- **Import:** choose the downloaded `wickworks-CM-120-case.json`, not the technician `.txt` summary. Imported notes intentionally appear unverified.
- **Time overrun:** shorten introductory narration and optional offline shot. Keep the working workflow, category connection, and actual Kiro evidence.

### YouTube copy

**Title:** WickWorks — From Appliance Label to Repair Case | Kiroween 2026 Frankenstein

**Description draft:**

WickWorks connects browser label OCR, Groq observation interpretation, deterministic safety rules, offline checklists, and a portable technician handoff. This demo uses fictional appliance profiles and illustrative checks; it is not manufacturer-verified repair advice.

Built for the Kiroween 2026 Frankenstein category.

Working app: [add public URL]
Source code: [add public GitHub URL]
Kiro development write-up: [add URL or repository path]

Publish as **Public**, verify playback while signed out, and paste that link into Devpost. Do not claim deployment or user-study results until completed.

### Final review checklist

- Video is below 3:00; target 2:50.
- First 15 seconds establish the user and problem.
- Real OCR/selection, real decision response, local stop, and case handoff are visible.
- No API key, personal notifications, or private documents are visible.
- Kiro claims match actual demonstrated usage.
- Speech and captions are intelligible; UI is readable on playback.
- Public YouTube, working app, GitHub/license, `.kiro/`, category choice, and Kiro write-up links are verified.

### Rehearsal evidence

Automated browser rehearsal on this project successfully scanned the sample as CM-120, submitted the safe coffee-maker observation and received an approved check, then triggered the burning-smell stop. Separate browser testing verified JSON transfer to a fresh browser and preservation of the stopped outcome. This does not replace a human practice take, final video review, or actual Kiro session evidence.

## Three first-time-user sessions — pending real participants

Recruit three people who have never seen the app. Do not coach them. Ask each to:

1. Find the fan profile and the “won’t turn on” problem.
2. Describe the fictional observation “the control feels stuck.”
3. Explain in their own words what Wick recommends and whether the profile represents a real manufacturer model.
4. Save and download their summary, then find how to start another repair.

Record time to first check, hesitation locations, wrong clicks, whether the stop instruction is understood, and whether the downloaded summary is found. Ask “What did you expect here?” after a hesitation; do not lead them. Obtain consent before recording. Do not ask them to touch a faulty appliance.

| Participant | Hesitations | Safety understood? | Summary found? | Change needed |
| --- | --- | --- | --- | --- |
| 1 | Pending | Pending | Pending | Pending |
| 2 | Pending | Pending | Pending | Pending |
| 3 | Pending | Pending | Pending | Pending |

No real participant sessions have been performed by the coding assistant. Automated browser checks are separate evidence.

## Kiro evidence checklist

The repository contains `.kiro/steering/` and `.kiro/specs/repair-guide/`. Their presence establishes artifacts, not proof of how Kiro was used.

- Capture a real Kiro session implementing or reviewing a requirement.
- Show the matching requirement, design decision, change, and test.
- If you actually use a hook, custom agent, MCP integration, or Kiro power, show its configuration and an actual run. Otherwise omit that claim.
- Separate changes made through other coding tools from work completed in Kiro.
- Keep project creation dates and eligibility evidence accurate.

## Chosen category: Frankenstein

The current category strategy and revised connected-case demo are in FRANKENSTEIN.md. Use that sequence for submission. This file retains the usability protocol; real participant sessions are still pending.
