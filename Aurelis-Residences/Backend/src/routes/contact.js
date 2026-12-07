import { t } from "elysia";
import { isEmail } from "../lib/config.js";

export const CONTACT_PATH = "/api/contact";
export const MAX_BODY_BYTES = 16 * 1024;
const APARTMENT_ID = /^[AB]-(?:[1-9]|1[0-5])-0[1-4]$/;

const contactBody = t.Object({
  name: t.String(),
  email: t.String(),
  phone: t.String(),
  preferredDate: t.String(),
  message: t.String(),
  apartmentId: t.Optional(t.String()),
}, { additionalProperties: false });

export class ContactBodyError extends Error {
  constructor(status) {
    super("Invalid contact request body");
    this.status = status;
  }
}

async function parseContactBody({ request, contentType }) {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    throw new ContactBodyError(413);
  }
  if (contentType !== "application/json" || !request.body) {
    throw new ContactBodyError(400);
  }

  const decoder = new TextDecoder("utf-8", { fatal: true });
  const reader = request.body.getReader();
  let bytes = 0;
  let json = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        throw new ContactBodyError(413);
      }
      json += decoder.decode(value, { stream: true });
    }
    return JSON.parse(json + decoder.decode());
  } catch (error) {
    if (error instanceof ContactBodyError) throw error;
    throw new ContactBodyError(400);
  } finally {
    reader.releaseLock();
  }
}

function todayInTimezone(formatter, now) {
  const parts = Object.fromEntries(formatter.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function validDate(value, today) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < today) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function registerContact(app, { timezone, sendViewingRequest, now }) {
  const formatter = new Intl.DateTimeFormat("en", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
  });

  return app.post(CONTACT_PATH, async ({ body, status }) => {
    const fields = Object.fromEntries(
      Object.entries(body).map(([field, value]) => [field, value.trim()]),
    );
    const { name, email, phone, preferredDate, message, apartmentId } = fields;

    if (name.length < 2 || name.length > 100 || !isEmail(email)
      || !/^[+\d][\d ().-]{6,19}$/.test(phone)
      || phone.replace(/\D/g, "").length < 7
      || !validDate(preferredDate, todayInTimezone(formatter, now()))
      || message.length < 1 || message.length > 2000
      || (apartmentId !== undefined && !APARTMENT_ID.test(apartmentId))) {
      return status(422, { success: false, message: "Check the viewing request fields." });
    }

    try {
      if (await sendViewingRequest(fields)) {
        return { success: true, message: "Viewing request sent" };
      }
    } catch {
      // SMTP diagnostics can contain credentials or visitor data.
    }
    return status(503, { success: false, message: "Email delivery is temporarily unavailable." });
  }, { parse: parseContactBody, body: contactBody });
}
