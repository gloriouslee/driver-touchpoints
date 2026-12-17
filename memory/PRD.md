# PRD — Continuum by FPT DCX (Connected Driver Experience prototype)

## Original problem statement
"I need to design an improved clickable prototype of the driver experiences defined in the documentation attached, this will allow to the viewers and users to understand the moments of true and the key digital touch points that take part in an ideal driving experience. The main areas to highlight in this are the technology contribution from FPT and how the accelerators will be able to contribute to the overall experience. The goal is to demonstrate FPT technical capabilities to build experiences across all the driving experience from the traditional and the AI standpoint. Build a clickable experience with the relevant images and build the images needed to user each of the touch points are properly illustrated and with the right content. there is another layer needed, which is the value impact to the driver and to the business. highlighting KPIs - Dn not add any references to ADOBE."

User choices: journey map + guided walkthrough; realistic photos with app screens; one journey with FPT AI accelerators clearly highlighted; KPIs named only (no numbers); open link, no login.

## Architecture
- Frontend-only React (CRA) app; no backend calls. Data extracted from FPT_DCX_Connected_Driver_Experience_V7.html + AI-First deck → `src/data/journey.json` (8 stages × 5 touchpoints, portfolio, measures).
- framer-motion (masked line reveals, scroll reveals), lenis smooth scroll, self-hosted fonts (Big Shoulders Display, Hanken Grotesk, JetBrains Mono).
- 42 AI-generated images (hero, Oliver portrait, 40 touchpoints) on Emergent CDN, mapped in `src/data/images.js`.
- Routes: `/` home, `/experience/:stageId/:step` (1–5 or `summary`).

## User personas
- FPT sales/solution teams presenting to OEM & dealer stakeholders; OEM executives viewing the link.

## Core requirements
- Journey map of 8 moments of truth, guided walkthrough of 40 touchpoints, FPT accelerator highlighting, driver + business value impact, KPIs to track, no Adobe references.

## Implemented (2026-12-17)
- Home: kinetic hero (masked reveal, 3D mouse tilt, parallax), marquee, Oliver persona, journey map, accelerator bento + touchpoint matrix filter, 5-layer architecture, KPI matrix + value model, CTA.
- Walkthrough player: photo scene + interactive simulated phone/HMI screen (CTA → AI response, source, event logged), FPT contribution, moment of truth (today vs AI-first), value for driver/business, KPIs to track, stage summaries (primary KPI, data, guardrail, handoff), accelerator strip, progress rail, keyboard nav.

## Backlog
- P1: Presenter mode (fullscreen, auto-advance, speaker notes); deep-dive scenarios from deck (focus rows) as extra slides.
- P2: Exception states (missing consent, no stock); PDF export of value matrix; shareable deep links per accelerator.
