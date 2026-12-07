# Bun + Elysia backend and SMTP
## API contract
GET /health -> 200 {"status":"ok"} (liveness only, not SMTP proof).
POST /api/contact, Content-Type application/json:
```json
{"name":"Demo Visitor","email":"visitor@example.com","phone":"+919876543210","preferredDate":"2027-01-15","message":"I would like a viewing.","apartmentId":"A-10-01"}
```
All five form fields required; apartmentId optional. Trim strings; name 2–100 chars, email valid <=254, phone 7–20 chars with digits and common separators, message 1–2000 chars, date valid YYYY-MM-DD not past in configured project timezone (Asia/Kolkata). Validate real calendar dates; optional ID matches inventory format/range. Use Elysia schema plus explicit business validation. Limit request body ~16 KB; reject unexpected fields or strip explicitly. No HTML input rendering. Return 200 {"success":true,"message":"Viewing request sent"} only after SMTP accepts recipient; 400/422 invalid, 413 oversized, 429 rate limit, 503 SMTP unavailable, 500 unexpected. Errors generic, no stack or credentials. UI handles both 400 and 422.

## SMTP
Install with Bun: `bun add elysia @elysiajs/cors nodemailer`. Test Nodemailer compatibility with selected Bun version. Create reusable transport with host smtp.gmail.com, port 465 secure true (or 587 secure false + requireTLS true). Auth user SMTP_USER, pass SMTP_APP_PASSWORD. Use authenticated address as From; fixed server-configured CONTACT_TO as To; validated visitor email as Reply-To. Subject fixed plus safe apartment ID. Plain-text body includes all fields and timestamp; avoid header injection and arbitrary recipients. Await sendMail and check accepted recipients. SMTP acceptance is not guaranteed inbox delivery; verify inbox during testing. Optional visitor confirmation only after primary send, failure must not misrepresent primary result; rate-limit to prevent abuse. Do not implement open relay.

## Environment template (Backend/.env.example)
```dotenv
PORT=3001
HOST=0.0.0.0
FRONTEND_ORIGIN=http://localhost:3000
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=
SMTP_APP_PASSWORD=
CONTACT_TO=
PROJECT_TIMEZONE=Asia/Kolkata
```
Validate config at startup; parse booleans explicitly. Gmail requires 2-Step Verification and app password availability; generate dedicated app password, store only in local ignored env or hosting secret settings. Never request or expose it in prompts, screenshots or logs. Revoke if exposed. Do not use normal account password. Set reasonable SMTP connection/greeting/socket timeouts; frontend timeout slightly longer. No TLS bypass.

## Security and reliability
Allow only configured frontend origins via CORS (exact origin, POST/GET/OPTIONS, Content-Type). CORS is not authentication. Rate limit e.g. 5 requests/15 min per IP plus global cap; use trusted proxy headers only if host documents them; otherwise conservative fallback. In-memory limiter is per-instance and resets on restart; document limitation. Honeypot optional, no hidden third-party tracking. Prevent duplicate UI submissions, no automatic retry after ambiguous timeout. Log request ID, outcome and duration only; no form payload, secrets or full SMTP error. Set bounded body size before parsing where supported by runtime/proxy. HTTPS in production. No public SMTP diagnostic endpoint.

## Tests
Inject mailer for validation/unit tests (mock only in tests). Test valid payload, missing/invalid fields, past date, rate limit, SMTP rejection, disallowed origin, duplicate click. Run real integration with controlled inbox locally and from deployed backend; check message contents and reply-to. Never claim live contact works without actual test. Start script `bun src/index.js`; listen on configured PORT and 0.0.0.0.
