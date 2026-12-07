# Aurelis Residences

A fictional luxury twin-tower development. The initial implementation covers the Next.js foundation and the viewing-request API. The 3D property journey and browser contact form are scheduled in [TASKS.md](TASKS.md). All property information is illustrative.

## Local setup

Install Node.js 24 and Bun 1.4.5. The lockfiles pin the JavaScript dependencies.

From this directory, start the frontend in one terminal.

```sh
cd Frontend
npm ci
cp .env.example .env.local
npm run dev
```

In a second terminal, configure and start the backend.

```sh
cd Backend
bun install --frozen-lockfile
cp .env.example .env
# Edit .env locally and set the SMTP account, app password and controlled inbox.
bun run start
```

Open the frontend at http://localhost:3000 and check the API with `curl -i http://localhost:3001/health`. Health reports process liveness. The API validates required settings at startup.

## Architecture

- **Frontend** uses Next.js 16.5.1, React 19.3.1, Tailwind CSS 4.3.3, and JavaScript with the App Router. Three.js, React Three Fiber, and Drei are installed for the later scene phases.
- **Backend** runs JavaScript on Bun with Elysia 1.4.32 and Nodemailer 10.6.4. Elysia validates JSON, applies CORS and rate limits, and sends a plain-text enquiry through TLS SMTP. The API returns success when SMTP accepts the configured recipient. Inbox delivery is verified separately.
- Rate limits are five attempts per source IP and 100 total per fixed 15-minute window, per process. Behind a proxy, visitors may share its connection IP. Configure a trusted client IP mechanism only after verifying the selected host's proxy behavior. Logs contain request ID, status, and duration.

## Environment variables

| Package | Variable | Purpose |
| --- | --- | --- |
| Frontend | `NEXT_PUBLIC_API_BASE_URL` | Public backend base URL. Set before building. |
| Backend | `PORT`, `HOST` | Listen address. Use the host-provided port in production and bind to all interfaces. |
| Backend | `FRONTEND_ORIGIN` | Exact frontend origin, including scheme and local port where applicable. |
| Backend | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | Gmail defaults to implicit TLS on 465. For 587, set `SMTP_SECURE=false` to require STARTTLS. |
| Backend | `SMTP_USER`, `SMTP_APP_PASSWORD` | Authenticated sender and dedicated Gmail app password. Store these server-side. |
| Backend | `CONTACT_TO` | Fixed recipient inbox. |
| Backend | `PROJECT_TIMEZONE` | Calendar cutoff for preferred dates. Defaults to `Asia/Kolkata`. |

Gmail requires an eligible account with 2-Step Verification enabled. [Google app password setup](https://support.google.com/accounts/answer/185833)

## API and verification

`GET /health` returns `{"status":"ok"}`. `POST /api/contact` accepts the following fields. Replace the sample preferred date with a valid future date when testing.

```sh
curl -i http://localhost:3001/api/contact \
  -H 'Origin: http://localhost:3000' \
  -H 'Content-Type: application/json' \
  --data '{"name":"Demo Visitor","email":"visitor@example.com","phone":"+919876543210","preferredDate":"2030-01-15","message":"Aurelis SMTP integration test.","apartmentId":"A-10-01"}'
```

Run this once with a controlled recipient and an email address you control in the test payload, then verify the actual message and `Reply-To` in the inbox. The apartment is optional. The API returns 200 on SMTP acceptance, 400 or 422 for bad input, 403 for a disallowed browser origin, 413 for an oversized body, 429 for rate limiting, 503 for SMTP failure, and 500 for unexpected errors. At the runtime body-size limit, Bun may return the 413 response directly. A successful enquiry does not reserve a property or confirm a viewing.

Run `npm run lint` and `npm run build` from `Frontend/` and `bun test` from `Backend/`. Delivery doubles are confined to automated tests. Real local and hosted receipt require a configured SMTP account and controlled inbox and are pending.

### Phase 0 and 1 verification

- `npm run lint` passed without warnings. `NEXT_TELEMETRY_DISABLED=1 npm run build` passed and prerendered the landing page. The scripts use Webpack because this workspace blocked Turbopack's internal worker port.
- `bun test` passed 22 tests with Bun 1.4.5. A loopback HTTP smoke check returned 200 for health, 422 for an invalid request, and 413 for an oversized request.
- SMTP authentication, inbox receipt, and hosted runtime egress remain unverified. Phase 2 is held at the hosted SMTP gate.

## Deployment

Deployment and paid services require explicit approval.

1. Select a backend host that permits outbound SMTP to Gmail on port 465 or 587. Provision a Bun service or build the included Dockerfile using `Aurelis-Residences/Backend` as the build context. Set environment variables in host settings, enable HTTPS, and configure `/health` as the health check. Render free web services block both SMTP ports. [Render SMTP policy](https://render.com/articles/can-i-send-email-over-smtp-from-render)
2. Import the repository in Vercel using `Aurelis-Residences/Frontend` as the root and the Next.js preset. Set `NEXT_PUBLIC_API_BASE_URL` to the backend HTTPS URL before the build.
3. Set backend `FRONTEND_ORIGIN` to the exact frontend HTTPS origin. Verify CORS preflight, SMTP connectivity, and actual receipt from the deployed application before release. Repeat browser and route verification when the remaining phases are implemented.
4. Review the staged diff and scan tracked files and history for credentials before publishing. Keep personal data and inbox evidence out of the public repository.

## Assets and licenses

This phase uses system fonts and project-authored markup and CSS. No external images, models, textures, or panoramas are included. Record the creator, source, license, and modifications for each asset when it is added.
