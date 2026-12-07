export const defaultTimezone = "Asia/Kolkata";
export const submissionTimeoutMs = 25_000;

const emailLocal = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i;
const emailDomain = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export function contactEndpoint(baseUrl) {
  try {
    const url = new URL(baseUrl?.trim());
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
      return null;
    }
    return url.toString().replace(/\/+$/, "") + "/api/contact";
  } catch {
    return null;
  }
}

export function propertyDate(timezone, now = new Date()) {
  const pieces = new Intl.DateTimeFormat("en", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const { year, month, day } = Object.fromEntries(pieces.map(({ type, value }) => [type, value]));
  return [year, month, day].join("-");
}

export function contactFields(formData, apartmentId) {
  const payload = Object.fromEntries(
    ["name", "email", "phone", "preferredDate", "message"].map((key) => [
      key, String(formData.get(key) ?? "").trim(),
    ]),
  );
  if (apartmentId) payload.apartmentId = apartmentId;
  return payload;
}

export function validateContact({ name, email, phone, preferredDate, message }, today) {
  const errors = {};
  const [local, domain, extra] = email.split("@");
  if (name.length < 2 || name.length > 100) errors.name = "Enter a name between 2 and 100 characters.";
  if (
    email.length > 254 || local.length > 64 || extra !== undefined ||
    !emailLocal.test(local) || !domain || !emailDomain.test(domain)
  ) {
    errors.email = "Enter a valid email address.";
  }
  if (!/^[+\d][\d ().-]{6,19}$/.test(phone) || phone.replace(/\D/g, "").length < 7) {
    errors.phone = "Enter a phone number with at least 7 digits.";
  }
  const date = new Date(preferredDate + "T00:00:00Z");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) || preferredDate < today ||
    !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== preferredDate
  ) {
    errors.preferredDate = "Choose today or a future date.";
  }
  if (message.length < 1 || message.length > 2000) errors.message = "Enter a message of up to 2,000 characters.";
  return errors;
}

const requestErrors = {
  400: "The viewing service couldn’t read the request. Check your details and try again.",
  403: "The viewing service couldn’t accept requests from this site.",
  413: "The viewing request is too large. Shorten the message and try again.",
  422: "The viewing service couldn’t accept the details. Check your details and preferred date.",
  429: "Too many requests were sent in a short time. Wait a few minutes before trying again.",
  503: "The email service is temporarily unavailable. Please try again later.",
};

export async function sendViewingRequest(endpoint, payload, signal) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

  if (response.status !== 200) {
    return { error: requestErrors[response.status] ?? "The viewing service couldn’t complete your request. Please try again later." };
  }

  const data = await response.json().catch(() => null);
  signal.throwIfAborted();
  return data?.success === true
    ? { success: true }
    : { error: "The viewing service didn’t confirm your request. Wait before trying again." };
}
