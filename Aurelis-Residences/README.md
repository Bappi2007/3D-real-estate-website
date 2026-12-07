# Aurelis Residences

A fictional luxury twin-tower development with an interactive 3D exterior, navigable floor maps, and a viewing-request API. Both towers have 15 levels and four apartments per floor. Each apartment has a detailed plan, room dimensions, a 360° tour of the living area and bedroom, and a viewing link. The viewing enquiry form submits to the Elysia API. All property information is illustrative.

## Local setup

Install Node.js 24 and Bun 1.4.5. The lockfiles pin the JavaScript dependencies.

From the `3D-real-estate-website` repository root, start the frontend in one terminal.

```sh
cd Frontend
npm ci
cp .env.example .env.local
npm run dev
```

In a second terminal at the repository root, configure and start the backend.

```sh
cd Backend
bun install --frozen-lockfile
cp .env.example .env
# Edit .env locally and set the SMTP account, app password and controlled inbox.
bun run start
```

Open the frontend at http://localhost:3000 and the viewing form at http://localhost:3000/contact. In Windows PowerShell, use `npm.cmd run dev` from `Frontend`. For the form, keep the backend running and use the exact origin in `FRONTEND_ORIGIN`. Check API process liveness with `curl -i http://localhost:3001/health`.

## Architecture

- **Frontend** uses Next.js 16.5.1, React 19.3.1, Tailwind CSS 4.3.3, and JavaScript with the App Router. The server renders the homepage shell and poster. A browser-only React Three Fiber scene uses Three.js and Drei to render the towers and handle orbit controls.
- **Backend** runs JavaScript on Bun with Elysia 1.4.32 and Nodemailer 10.6.4. Elysia validates JSON, applies CORS and rate limits, and sends a plain-text enquiry through TLS SMTP. The API returns success when SMTP accepts the configured recipient. Inbox delivery is verified separately.
- Rate limits are five attempts per source IP and 100 total per fixed 15-minute window, per process. Behind a proxy, visitors may share its connection IP. Configure a trusted client IP mechanism only after verifying the selected host's proxy behavior. Logs contain request ID, status, and duration.

## Environment variables

| Package | Variable | Purpose |
| --- | --- | --- |
| Frontend | `NEXT_PUBLIC_API_BASE_URL` | Public backend base URL. Set before building. |
| Frontend | `PROJECT_TIMEZONE` (optional) | Preferred date cutoff. Set to match the backend when using a timezone other than `Asia/Kolkata`. |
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
- Local Gmail SMTP authentication succeeded with the configured app password. Record inbox receipt separately from SMTP acceptance. Hosted SMTP verification remains open while frontend development proceeds.

### Phase 2 verification (2026-12-08)

- `npm.cmd run lint` and `npm.cmd run build` passed on Windows with Node.js 24.15.0. The build prerendered `/` and `/contact`.
- Chrome 158 with software WebGL rendered both towers at 1440×900, 1024×768, 390×844, and 360×800. Browser checks passed for mouse drag and wheel zoom, keyboard camera controls, reset, About and contact navigation, and no horizontal overflow.
- Emulated touch passed normal scrolling, drag, pinch, and leaving exploration mode. Reduced motion, disabled JavaScript, disabled WebGL, and forced WebGL context loss with retry were checked. Physical mobile GPUs and frame rates remain unmeasured.

### Phase 3 verification (2026-12-08)

- `npm.cmd run lint` and `npm.cmd run build` passed. An inventory check verified 30 floors, 120 unique and deterministic unit IDs, and rejection of invalid towers, levels, and apartment IDs.
- Chrome 158 verified the exact gold floor highlight, direct floor picking, drag threshold, linked floor route, refresh, and browser back and forward. All four apartment types showed the expected facts and availability through hover and keyboard focus.
- Emulated mobile checks covered direct taps in the 3D scene and on the floor map. Floor and unit selection also worked with WebGL or JavaScript disabled. Invalid floor and apartment URLs returned a 404 with a link back to the towers.

### Phase 4 verification (2026-12-08)

- `npm.cmd run lint` and `npm.cmd run build` passed. Checked all 120 apartments against the four layout definitions for bedroom, bathroom, and balcony counts, consistent room dimensions, and non-overlapping plan geometry.
- Chrome 158 verified all four original SVG plans, apartment facts, the room list, and navigation back to the selected floor. Available apartments preserve their unit ID in the viewing link. Unavailable apartments link to a general enquiry.
- Browser checks covered emulated mobile, keyboard and touch zoom up to 200%, zoom reset, JavaScript-disabled access, and invalid apartment URLs. The viewing link carries the selected unit into the contact page.

### Phase 5 verification (2026-12-08)

- `npm.cmd run lint` and `npm.cmd run build` passed. Verified plan-derived room dimensions and a corresponding still for both rooms across all 120 apartments.
- Chrome 158 verified a full 360° turn in each room with the camera at a fixed position, clamped vertical movement, mouse drag, keyboard controls, zoom and reset, and deep links. The camera stays still without input.
- Emulated touch verified drag and restoring normal scrolling at 360 px. Room links and booking navigation worked with JavaScript disabled. Tests covered WebGL unavailable, deliberate context loss and recovery, and invalid room or apartment routes. Physical mobile GPU performance remains unmeasured.

### Phase 6 verification (2026-12-08)

- `npm.cmd run lint`, `npm.cmd run build`, and all 22 `bun.cmd test` cases passed. Checked the property-timezone date cutoff and API URL validation separately.
- Chrome 158 exercised the viewing form against a temporary Elysia listener with a test mailer. Checks covered apartment context, general enquiries, field validation and focus, a single POST on rapid double-submit, successful API acceptance, SMTP failure, rate limiting, timeout, and network or unexpected response errors. Failed requests kept the entered values and timed-out requests were not automatically retried.
- Reviewed the form at desktop and emulated mobile widths. With JavaScript disabled, the form explains how to enable submission. The test mailer sent no email. A real inbox receipt from the browser form and the hosted SMTP path remain release verification items.

## Deployment

Deployment and paid services require explicit approval.

1. Select a backend host that permits outbound SMTP to Gmail on port 465 or 587. Provision a Bun service or build the included Dockerfile using `Backend` as the build context. Set environment variables in host settings, enable HTTPS, and configure `/health` as the health check. Render free web services block both SMTP ports. [Render SMTP policy](https://render.com/articles/can-i-send-email-over-smtp-from-render)
2. Import the repository in Vercel using `Frontend` as the root and the Next.js preset. Set `NEXT_PUBLIC_API_BASE_URL` to the backend HTTPS URL before the build.
3. Set backend `FRONTEND_ORIGIN` to the exact frontend HTTPS origin. Verify CORS preflight, SMTP connectivity, and actual receipt from the deployed application before release. Repeat browser and route verification when the remaining phases are implemented.
4. Review the staged diff and scan tracked files and history for credentials before publishing. Keep personal data and inbox evidence out of the public repository.

## Assets and licenses

The tower geometry, landscaping, and materials are project-authored and generated in `Frontend/components/three/twin-towers.js`. The desktop and portrait WebP stills in `Frontend/public/images/` are unretouched captures of that scene. The apartment plans are project-authored SVG drawings built from `Frontend/data/plans.js`. The tours use original procedural Three.js interiors in `Frontend/components/tour/room-interior.js`, sized from the apartment plans. The eight WebP files in `Frontend/public/images/tours/` are direct camera captures of those rooms for 2D fallback. The homepage uses system fonts. These assets have no third-party source.
