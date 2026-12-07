import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { createRateLimiter } from "./lib/rate-limit.js";
import { CONTACT_PATH, ContactBodyError, registerContact } from "./routes/contact.js";

export function createApp({ origin, timezone, sendViewingRequest, now = () => new Date(), log = console.info }) {
  const checkRateLimit = createRateLimiter(() => now().getTime());
  const contactRequests = new WeakMap();

  const app = new Elysia({ normalize: false, strictPath: true })
    .use(cors({
      origin,
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type"],
      credentials: false,
    }))
    .onRequest(({ request, path, server, set, status }) => {
      if (request.method !== "POST" || path !== CONTACT_PATH) return;

      const id = crypto.randomUUID();
      contactRequests.set(request, { id, started: performance.now() });
      set.headers["cache-control"] = "no-store";

      const requestOrigin = request.headers.get("origin");
      if (requestOrigin !== null && requestOrigin !== origin) {
        return status(403, { success: false, message: "Origin is not allowed." });
      }

      const retryAfter = checkRateLimit(server?.requestIP(request)?.address ?? "unknown");
      if (retryAfter) {
        set.headers["retry-after"] = String(retryAfter);
        return status(429, { success: false, message: "Too many requests. Please try again later." });
      }
    })
    .onError(({ code, error, status }) => {
      const bodyError = code === "PARSE" ? error.cause : error;
      if (bodyError instanceof ContactBodyError) {
        const message = bodyError.status === 413 ? "Request is too large." : "Invalid JSON request.";
        return status(bodyError.status, { success: false, message });
      }
      if (code === "VALIDATION") {
        return status(422, { success: false, message: "Check the viewing request fields." });
      }
      if (code === "PARSE") {
        return status(400, { success: false, message: "Invalid JSON request." });
      }
      if (code === "NOT_FOUND") {
        return status(404, { success: false, message: "Route not found." });
      }
      return status(500, { success: false, message: "An unexpected error occurred." });
    })
    .onAfterResponse(({ request, set }) => {
      const entry = contactRequests.get(request);
      if (!entry) return;
      log(JSON.stringify({
        requestId: entry.id,
        status: set.status ?? 200,
        durationMs: Math.round(performance.now() - entry.started),
      }));
    })
    .get("/health", () => ({ status: "ok" }));

  return registerContact(app, { timezone, sendViewingRequest, now });
}
