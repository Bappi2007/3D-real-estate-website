# Codex instructions — Aurelis Residences
Read PRD.md, DESIGN.md, ARCHITECTURE.md, THREEJS.md, BACKEND.md, WORKFLOW.md, DEPLOYMENT.md and TASKS.md before editing. The original assignment requirements in PRD take precedence over optional design proposals. This is a 24-hour internship assessment; AI tools are permitted, applicant must explain code.

## Non-negotiable
- Next.js App Router frontend, Three.js/R3F, Bun runtime with Elysia backend, real SMTP using app password. Do not substitute Vite, Express, Node runtime for backend, mail API or mocked production mail.
- Use JavaScript and separate Frontend/Backend roots. Keep all six required experiences functional. No unnecessary database/auth/payments.
- Never read, print, commit or ask user to paste secrets into chat. Create .env.example placeholders, ignore .env and variants except examples; inspect staged diff before commits. Never expose SMTP in NEXT_PUBLIC variables.
- Use original or licensed assets; record provenance. No fake 360° images, fake success, fabricated test results or deployment claims.

## Execution protocol
Inspect repository and current tools first. If empty, scaffold; if existing, preserve working code. Provide short plan and implement TASKS phases in order, with early hosted SMTP feasibility check. Use small changes, clear components, deterministic data, accessible DOM controls and mobile fallback. Run relevant lint/build/tests after each phase; report exact commands and results. Fix errors before adding polish. Keep README updated with actual commands and known limitations. Do not push, deploy, spend money or change account settings without user authorization. Ask for decisions only when blocking (e.g. SMTP-capable hosting or licensed panorama choice); never invent credentials.

## Completion criteria
Trace R1–R8 to working features and evidence. Verify actual live site including email receipt; if unable, state blocker explicitly. Keep optional features behind mandatory completion. Provide concise handoff: files changed, tests run, outstanding issues, deployment steps, and explanation of architecture for interview. Do not mark tasks complete based on code presence alone.

## First prompt
"Read AGENTS.md and all referenced documents. Inspect the workspace, propose a short implementation plan, then execute Phase 0 and Phase 1 in TASKS.md. Stop and report any hosting/SMTP blockers before proceeding. Do not expose secrets."
