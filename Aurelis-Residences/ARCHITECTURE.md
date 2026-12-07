# Architecture
## Stack
Next.js App Router (JavaScript, not TypeScript unless required by tooling), React, Three.js, React Three Fiber, Drei, Tailwind CSS, optional GSAP for camera transitions; Bun + Elysia + Nodemailer backend. Use React state/URL state first; Zustand only if cross-component complexity warrants it. Pin mutually compatible versions and commit lockfiles. No database required.

## Repository
```text
Frontend/
  app/{page.js,layout.js,globals.css,contact/page.js,explore/[tower]/[level]/page.js,apartment/[id]/page.js,apartment/[id]/tour/page.js}
  components/{three,property,floorplan,virtual-tour,forms,ui}/
  data/{inventory.js,plans.js,rooms.js}
  lib/{api.js,inventory.js}
  public/{models,textures,panoramas,images}/
  .env.example
  package.json
Backend/
  src/{index.js,routes/contact.js,services/mailer.js,lib/config.js,lib/rate-limit.js}
  tests/
  .env.example
  package.json
  Dockerfile
README.md
Aurelis-Residences/
  AGENTS.md
  README.md
  PRD.md DESIGN.md ARCHITECTURE.md THREEJS.md BACKEND.md WORKFLOW.md DEPLOYMENT.md TASKS.md
```

## Boundaries
Server-render semantic route shell and inventory where possible; browser-only Canvas and panorama components use client boundaries and dynamic import with SSR disabled inside a client component. Never access window at module scope on server. Route-specific canvases avoid simultaneous WebGL contexts; dispose resources on unmount. Shared inventory is frontend public demo data, not a source of real booking truth. Backend accepts optional unit ID as context, not a reservation. Validate IDs before displaying or accepting them. Use URL as canonical tower/level/unit state; local state for hover, camera and room. Invalid route gives 404 or explicit recovery, not silent wrong unit.

## Data flow
Browser -> Next.js route -> public inventory -> scene + DOM controls. Contact form -> HTTPS POST /api/contact on Elysia -> validation/rate limiting -> SMTP transport -> configured inbox -> truthful JSON response. No credentials in browser. NEXT_PUBLIC_API_BASE_URL is public only. No frontend server action bypassing Elysia. Use fetch timeout and no automatic POST retries.

## Quality
Provide loading/error boundaries, semantic 2D alternatives and direct links. Pause rendering when hidden where feasible; avoid large client bundle on non-3D routes. Test unit data, routes, selection, form errors, real hosted email and mobile. Keep logs free of personal data. Separate deploy roots; document actual versions and commands after installation.
