# Deployment and submission
## Early hosting gate
Choose backend host with outbound SMTP to Gmail on 465 or 587. Render/Railway/Fly.io are examples from brief, not verified compatible on every plan. Check current provider policy and test actual connection from deployed runtime before committing. If blocked, choose SMTP-capable host/plan with user approval; do not replace required SMTP with HTTP mail API. Costs and provider policies not verified in this package.

## Local setup
Install Git, supported Node.js for Next.js and Bun for backend. From repo root scaffold Frontend with create-next-app (JavaScript, App Router, Tailwind, ESLint); install three @react-three/fiber @react-three/drei and optional gsap lucide-react. Backend: bun init, bun add elysia @elysiajs/cors nodemailer. Commit lockfiles. Configure ignored local env files from examples. Frontend `.env.local`: NEXT_PUBLIC_API_BASE_URL=http://localhost:3001. Backend env per BACKEND.md. Run frontend `npm run dev`, backend `bun run start` (define script). Verify local health and real email with test inbox.

## Backend deployment
Use host's Bun support or Docker. Example Dockerfile (pin tested Bun image version before release):
```dockerfile
FROM oven/bun:1
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production
COPY src ./src
ENV NODE_ENV=production
EXPOSE 3001
CMD ["bun", "src/index.js"]
```
Adjust lockfile name to actual generated file. Set the root directory to `Backend` and the health check path to `/health`. Bind to `0.0.0.0` on the `PORT` supplied by the host. Set all secrets in provider dashboard; FRONTEND_ORIGIN exact production frontend URL. Test health and real SMTP from deployed service; inspect sanitized logs. No secret build args.

## Vercel frontend
Import the GitHub repository, set the root directory to `Frontend`, and use the Next.js preset with install and build defaults matching the lockfile. Set NEXT_PUBLIC_API_BASE_URL=https://<backend-host> (no trailing slash or normalize). Deploy; update backend FRONTEND_ORIGIN to actual HTTPS frontend origin, redeploy backend if needed. Rebuild frontend after changing public env. Preview origins only if explicitly allowed. Verify no mixed content and CORS preflight. Test direct links and refresh.

## Git and secrets
Root .gitignore: node_modules/, .next/, dist/, coverage/, .env, .env.*, !.env.example, *.log. Ensure examples contain placeholders only. Review `git status`, `git diff --cached`, scan tracked files/history for secrets before public push. If leaked, revoke immediately and clean history; deletion in latest commit is insufficient. Do not publish test emails or personal data. Public repo only after review.

## Release verification
Run frontend lint and production build; backend tests with Bun; test desktop/mobile, all required routes, two tours, form validation, CORS and actual live email receipt. Check WebGL fallback and reduced motion. Record actual URLs, test date, limitations and asset licenses in README. README must cover setup, env names, deployment, architecture, assets and usage. Submit public repo + live site; optional unlisted video 5–10 min with accessible link. Do not submit a localhost URL or claim unverified delivery.
