# Aurelis Residences — Product requirements
Status: implementation specification, not a completed application. Source: Olentra Technologies Software Engineer Intern assignment brief supplied by applicant.

## Product
A fictional luxury residential development: two landscaped towers, A and B, each with 15 residential levels and four apartments per level. Tagline: Elevated Living. Exceptional Perspectives. All inventory and architectural dimensions are illustrative, not real offers. Goal: guide a prospective buyer from exploring the exterior to requesting a private viewing.

## Mandatory requirements and acceptance criteria
| ID | Requirement | Acceptance test |
|---|---|---|
| R1 | Full-screen interactive 3D building hero, name, tagline, About, Contact, Book a viewing | Drag/orbit and zoom on desktop and touch; navigation and CTA work |
| R2 | Floor picker | Choose either tower and levels 1–15; exact floor highlights; Level N label and View floor plan button update |
| R3 | Floor view | Top-down floor shows four apartments; hover or tap shows type, area, bedrooms, bathrooms, balconies and availability |
| R4 | Detailed apartment plan | Room labels, key numbers, selected apartment identity and booking CTA are visible |
| R5 | 360° room tour | At least two actual spherical room views; drag changes viewing direction; Living + Kitchen and Bedroom tabs work |
| R6 | Viewing request | Name, email, phone, preferred date and message submitted to Elysia; real SMTP email arrives at configured recipient |
| R7 | Required stack | Next.js frontend with Three.js/R3F; Bun runtime and Elysia backend; SMTP app password server-side |
| R8 | Delivery | Public GitHub repo, live website with functioning email, README with setup, env, deployment and asset sources |

## Scope and priorities
P0: R1–R8. P1 only after P0: day/sunset/night, camera transitions, enhanced loading, confirmation email. Responsive controls and graceful failure are baseline quality even though listed as polish in the brief. No payments, login, database, CRM, actual reservation or real property claims. Form is an enquiry, not a confirmed appointment. No fake success.

## Inventory contract
Stable IDs A-10-01 etc.; floors 1–15; four units per floor. Example types: 2 Bed Garden (105 m², 2 bed, 2 bath, 1 balcony); 3 Bed Corner (145 m², 3 bed, 3 bath, 2 balconies); 3 Bed Signature (160 m², 3 bed, 3 bath, 2 balconies); 4 Bed Grand (195 m², 4 bed, 4 bath, 3 balconies). Define consistent plan geometry for each type or clearly limit detailed plan to one supported unit while still showing all cards. Prefer reusable type-specific SVGs. Deterministic availability; no random changes on refresh. Unavailable units show status and may request general enquiry, not claim availability. Keep area units consistent; label illustrative dimensions.

## Deliverables
Public repo, live URL, optional 5–10 minute video explaining architecture, interaction and real email. AI tools explicitly allowed; applicant must understand implementation. README includes asset author/source URL/license/modifications or AI provenance, setup commands, env variable names without values, deployment and limitations. Do not publish secrets or personal test data.
