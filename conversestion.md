# Aurelis Residences Codex handoff

## Original assignment

Build a fictional luxury real estate website for a software engineering internship assessment. The visitor should be able to explore two 3D towers, pick a floor, inspect one of four apartments on that floor, view its detailed plan, tour two rooms in 360°, and request a private viewing by email. The final submission requires a public GitHub repository, a live website with a verified email flow, and a README covering setup, architecture, environment variables, asset licenses, and deployment.

The apps are in [Frontend/](Frontend/) and [Backend/](Backend/) at the repository root. Read the nine specification files in [Aurelis-Residences/](Aurelis-Residences/) before editing. Start with [AGENTS.md](Aurelis-Residences/AGENTS.md), then read [PRD.md](Aurelis-Residences/PRD.md), [DESIGN.md](Aurelis-Residences/DESIGN.md), [ARCHITECTURE.md](Aurelis-Residences/ARCHITECTURE.md), [THREEJS.md](Aurelis-Residences/THREEJS.md), [BACKEND.md](Aurelis-Residences/BACKEND.md), [WORKFLOW.md](Aurelis-Residences/WORKFLOW.md), [DEPLOYMENT.md](Aurelis-Residences/DEPLOYMENT.md), and [TASKS.md](Aurelis-Residences/TASKS.md).

The user asked to start with Phases 0 and 1, follow the phases in order, test each feature, prioritize mandatory features, and report SMTP or hosting blockers before proceeding. Use separate `Frontend/` and `Backend/` directories, JavaScript, Next.js App Router, React Three Fiber and Three.js, Bun and Elysia, and real SMTP with an app password. Keep credentials out of chat, browser code, logs, and Git. Production email must use real SMTP. Obtain explicit user approval before deployment, public push, paid actions, or account changes.

## What is implemented

- **Phase 0 local setup.** The frontend has a minimal branded landing page, Next.js 16.5.1, Tailwind, ESLint, and installed Three.js, React Three Fiber, and Drei dependencies. The backend has Bun 1.4.5, Elysia, CORS, and Nodemailer. Both lockfiles, environment examples, and repository secret ignores are in place. The frontend scripts use Webpack because Turbopack's internal worker could not bind a port in the previous workspace.
- **Phase 1 API.** `GET /health` reports liveness. `POST /api/contact` validates the required fields and optional apartment ID, enforces exact-origin CORS, limits bodies to 16 KB, and rate limits requests. The production transport uses TLS SMTP with a fixed recipient and the validated visitor address as `Reply-To`. Success requires SMTP acceptance of the configured recipient. The backend also has a Dockerfile.
- **Documentation.** The [project README](Aurelis-Residences/README.md) covers commands, environment variables, API behavior, deployment, and asset provenance. The landing page uses system fonts and project-authored CSS. The 3D assets and browser contact form are still pending.

## Verification and blockers

- Previous run in `Frontend/` passed `npm run lint` and `NEXT_TELEMETRY_DISABLED=1 npm run build`. The production build prerendered the landing page.
- Previous run in `Backend/` passed all 22 `bun test` cases. Delivery doubles were used in automated tests. A loopback HTTP smoke check returned 200 for health, 422 for invalid input, and 413 for an oversized request.
- Real SMTP authentication and inbox receipt remain unverified. At handoff, `Backend/.env` was absent. The user needs to configure an eligible Gmail account with 2-Step Verification, a dedicated app password, and a controlled recipient through ignored local settings. Ask for readiness only. Use the test request in the project README and verify the actual message contents and `Reply-To` in the inbox.
- Hosted SMTP remains unverified. No deployment or paid action was performed. A host must allow outbound SMTP to Gmail on port 465 or 587. Render free web services block both. Recheck the chosen host's policy and verify from its deployed runtime after the user explicitly approves deployment. [Render SMTP policy](https://render.com/articles/can-i-send-email-over-smtp-from-render)
- Bun was available at `/tmp/aurelis-bun/node_modules/.bin/bun` at handoff. Check `bun --version` and the temporary path before relying on either in another tab. The [README](Aurelis-Residences/README.md) has the normal setup commands.

## Where to resume

1. Resolve the Phase 1 gate first. Verify a real local delivery with the configured inbox. With explicit approval, deploy the minimal backend to an SMTP-capable host and repeat the check from the hosted runtime. Record API acceptance and inbox receipt separately. Phase 2 is paused at this gate.
2. **Phase 2.** Implement the procedural twin-tower hero, orbit and zoom, accessible navigation and viewing CTA, and a WebGL fallback. Verify mouse, touch, and keyboard behavior.
3. **Phases 3–5.** Build deterministic inventory for two towers, 15 levels each, and four apartments per level. Keep floor selection and highlights synchronized. Add the top-down unit map, labeled apartment plans, and two genuinely navigable 360° rooms, Living + Kitchen and Bedroom. Verify direct URLs, mobile interaction, and fallbacks.
4. **Phase 6.** Connect the browser contact form to Elysia. Preserve form values on errors, prevent duplicate submissions, and show success only after API confirmation. Finish responsive, keyboard, reduced-motion, and performance checks before optional polish.
5. **Phases 7–8.** With approval, deploy the complete app, verify production CORS and actual email receipt, and record evidence for R1–R8 in the README and release checklist. Review files and history for secrets before publishing. Supply the public repo and live site URLs after verification.
