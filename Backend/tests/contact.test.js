import { describe, expect, test } from "bun:test";
import { createApp } from "../src/app.js";
import { createRateLimiter } from "../src/lib/rate-limit.js";

const origin = "http://localhost:3000";
const now = () => new Date("2027-01-14T20:00:00Z");
const valid = {
  name: " Demo Visitor ",
  email: "visitor@example.com",
  phone: "+91 98765 43210",
  preferredDate: "2027-01-15",
  message: "I would like a viewing.",
  apartmentId: "A-10-01",
};

function setup(sendViewingRequest = async () => true, log = () => {}) {
  return createApp({ origin, timezone: "Asia/Kolkata", sendViewingRequest, now, log });
}

function post(app, body = JSON.stringify(valid), headers = {}, options = {}) {
  return app.handle(new Request("http://localhost/api/contact", {
    method: "POST",
    body,
    headers: { "Content-Type": "application/json", Origin: origin, ...headers },
    ...options,
  }));
}

describe("viewing request API", () => {
  test("health reports liveness", async () => {
    const response = await setup().handle(new Request("http://localhost/health"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });

  test("trims fields, allows a general enquiry and awaits SMTP acceptance", async () => {
    let sent;
    const app = setup(async (fields) => {
      sent = fields;
      return true;
    });
    const response = await post(app, JSON.stringify({ ...valid, apartmentId: undefined }));
    expect(response.status).toBe(200);
    expect(response.headers.get("access-control-allow-origin")).toBe(origin);
    expect(await response.json()).toEqual({ success: true, message: "Viewing request sent" });
    expect(sent).toEqual({ ...valid, name: "Demo Visitor", apartmentId: undefined });
  });

  for (const invalid of [
    { name: undefined }, { name: " " }, { email: "bad" }, { email: "a@example.com,b@example.com" },
    { phone: "-------" }, { message: "" }, { message: "x".repeat(2001) },
    { preferredDate: "2027-01-14" }, { preferredDate: "2027-02-29" },
    { apartmentId: "A-16-01" }, { apartmentId: "B-2-05" }, { to: "other@example.com" },
  ]) {
    test(`rejects invalid ${Object.keys(invalid)[0]} before delivery`, async () => {
      let deliveries = 0;
      const response = await post(setup(async () => {
        deliveries += 1;
        return true;
      }), JSON.stringify({ ...valid, ...invalid }));
      expect(response.status).toBe(422);
      expect(deliveries).toBe(0);
      expect(await response.json()).toEqual({ success: false, message: "Check the viewing request fields." });
    });
  }

  test("rejects malformed JSON and incorrect content type", async () => {
    expect((await post(setup(), "{")).status).toBe(400);
    expect((await post(setup(), "text", { "Content-Type": "text/plain" })).status).toBe(400);
  });

  test("limits both declared and streamed bodies", async () => {
    expect((await post(setup(), "{}", { "Content-Length": "17000" })).status).toBe(413);
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(16_385));
        controller.close();
      },
    });
    expect((await post(setup(), stream, {}, { duplex: "half" })).status).toBe(413);
  });

  test("allows exact-origin preflight and denies a different origin", async () => {
    const app = setup();
    function preflight(requestOrigin) {
      return app.handle(new Request("http://localhost/api/contact", {
        method: "OPTIONS",
        headers: {
          Origin: requestOrigin,
          "Access-Control-Request-Method": "POST",
          "Access-Control-Request-Headers": "Content-Type",
        },
      }));
    }
    const allowed = await preflight(origin);
    expect(allowed.ok).toBe(true);
    expect(allowed.headers.get("access-control-allow-origin")).toBe(origin);
    expect((await preflight("http://localhost:3001")).headers.get("access-control-allow-origin")).toBeNull();
    const denied = await post(app, undefined, { Origin: "http://localhost:3001" });
    expect(denied.status).toBe(403);
    expect(denied.headers.get("access-control-allow-origin")).toBeNull();
  });

  test("rate limits repeated requests regardless of spoofed forwarding headers", async () => {
    const app = setup();
    for (let request = 0; request < 5; request += 1) {
      expect((await post(app)).status).toBe(200);
    }
    const limited = await post(app, undefined, { "X-Forwarded-For": "192.0.2.10" });
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("900");
  });

  test("only accepts the canonical contact path", async () => {
    const response = await setup().handle(new Request("http://localhost/api/contact/", {
      method: "POST",
      body: JSON.stringify(valid),
      headers: { "Content-Type": "application/json", Origin: origin },
    }));
    expect(response.status).toBe(404);
  });

  test("enforces a global cap and resets counters after the window", () => {
    let time = 0;
    const limit = createRateLimiter(() => time);
    for (let ip = 0; ip < 100; ip += 1) expect(limit(String(ip))).toBe(0);
    expect(limit("new")).toBe(900);
    time = 900_000;
    expect(limit("new")).toBe(0);
  });

  test("returns generic 503 when SMTP rejects or throws", async () => {
    const rejected = await post(setup(async () => false));
    const error = await post(setup(async () => { throw new Error("private SMTP diagnostic"); }));
    for (const response of [rejected, error]) {
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({
        success: false, message: "Email delivery is temporarily unavailable.",
      });
    }
  });

  test("logs only request ID, status and timing", async () => {
    const logs = [];
    const response = await post(setup(async () => false, (entry) => logs.push(JSON.parse(entry))));
    expect(response.status).toBe(503);
    await Bun.sleep(0);
    expect(logs).toEqual([{ requestId: expect.any(String), status: 503, durationMs: expect.any(Number) }]);
  });
});
