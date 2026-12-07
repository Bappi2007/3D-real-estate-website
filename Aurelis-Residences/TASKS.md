# 24-hour implementation plan
All tasks initially unchecked. Time allocations are proposed, not actual progress. Prioritize mandatory features; stop optional work if behind. Early SMTP probe is infrastructure risk reduction, not a change to the brief's feature priority.

## Phase 0 — Setup (1h)
- [ ] Inspect environment; scaffold Next.js and Bun/Elysia roots; lock dependencies; ignore secrets; create README and env examples.
- [ ] Confirm SMTP-capable backend host and app password availability without exposing credentials.

## Phase 1 — Email risk spike (2h)
- [ ] Implement health and contact API with validation, SMTP, rate limit and CORS; test mocked errors and real local email.
- [ ] Deploy minimal backend with approval; verify real hosted email. Resolve blocked SMTP before polish.

## Phase 2 — Hero (4h)
- [x] Build two procedural towers, landscaping, camera controls, semantic hero/nav/CTA (R1).
- [x] Verify orbit on mouse and emulated touch, keyboard controls, and WebGL fallback. See [Phase 2 verification](README.md#phase-2-verification-2026-12-08).

## Phase 3 — Floor and units (3h)
- [x] Deterministic inventory, tower/level selection, highlight, route (R2).
- [x] Top-down floor map and unit cards, hover/tap/keyboard (R3). See [Phase 3 verification](README.md#phase-3-verification-2026-12-08).

## Phase 4 — Plans (2h)
- [x] Labeled detailed SVG plans, facts, booking CTA (R4). See [Phase 4 verification](README.md#phase-4-verification-2026-12-08).

## Phase 5 — Tours (2h)
- [x] Two true 360° rooms, tabs, drag, loading/fallback, asset attribution (R5). See [Phase 5 verification](README.md#phase-5-verification-2026-12-08).

## Phase 6 — Contact and polish (3h)
- [x] Connect form to Elysia, validate all fields, and verify success and errors with a test mailer (R6). Real inbox receipt remains a release check.
- [x] Verify responsive contact layout, keyboard focus, and loading feedback. Existing 3D reduced-motion and fallback checks are recorded above. See [Phase 6 verification](README.md#phase-6-verification-2026-12-08).

## Phase 7 — Deployment and QA (2h)
- [ ] Deploy frontend and final backend, verify production CORS and real inbox receipt (R7/R8).
- [ ] Run lint/build/tests; check direct routes, mobile, WebGL failure, invalid IDs, SMTP errors.

## Phase 8 — Handoff (2h)
- [ ] README setup/env/deployment/assets, public GitHub URL, live URL, secret scan.
- [ ] Optional 5–10 min walkthrough, redact credentials and personal data.

## Buffer (3h)
- [ ] Fix mandatory defects first; preserve time for rest and submission.

## Release evidence matrix
| Requirement | Evidence to record |
|---|---|
| R1 | desktop/mobile orbit and navigation test |
| R2 | tower/level selection matches highlighted mesh |
| R3 | unit card all fields via hover/tap/keyboard |
| R4 | plan labels and facts match inventory |
| R5 | both rooms full yaw and pitch interaction |
| R6 | live POST success and actual inbox receipt; failure test |
| R7 | package manifests and Bun runtime logs (redacted) |
| R8 | public repo, live URL, README and asset manifest |

Record pass/fail, command or manual steps, date and evidence. No fabricated screenshots or test claims. Total budget: 24h.
