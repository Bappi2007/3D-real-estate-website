const EMAIL_LOCAL = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i;
const EMAIL_DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export function isEmail(value) {
  const [local, domain, extra] = value.split("@");
  return value.length <= 254 && local.length <= 64 && domain !== undefined
    && extra === undefined && EMAIL_LOCAL.test(local) && EMAIL_DOMAIN.test(domain)
    && !/[\r\n]/.test(value);
}

export function loadConfig(env) {
  function required(name) {
    const value = env[name]?.trim();
    if (!value) throw new Error(`Missing configuration: ${name}`);
    return value;
  }

  function port(name, fallback) {
    const value = Number(env[name] ?? fallback);
    if (!Number.isInteger(value) || value < 1 || value > 65535) {
      throw new Error(`Invalid configuration: ${name}`);
    }
    return value;
  }

  const origin = required("FRONTEND_ORIGIN");
  const originUrl = URL.parse(origin);
  if (originUrl?.origin !== origin || !["http:", "https:"].includes(originUrl.protocol)) {
    throw new Error("Invalid configuration: FRONTEND_ORIGIN");
  }

  const secure = env.SMTP_SECURE ?? "true";
  if (secure !== "true" && secure !== "false") {
    throw new Error("Invalid configuration: SMTP_SECURE");
  }

  const timezone = env.PROJECT_TIMEZONE ?? "Asia/Kolkata";
  try {
    new Intl.DateTimeFormat("en", { timeZone: timezone });
  } catch {
    throw new Error("Invalid configuration: PROJECT_TIMEZONE");
  }

  const user = required("SMTP_USER");
  const recipient = required("CONTACT_TO");
  if (!isEmail(user) || !isEmail(recipient)) {
    throw new Error("Invalid configuration: SMTP_USER or CONTACT_TO");
  }

  return {
    port: port("PORT", 3001),
    host: env.HOST ?? "0.0.0.0",
    origin,
    timezone,
    smtp: {
      host: env.SMTP_HOST ?? "smtp.gmail.com",
      port: port("SMTP_PORT", secure === "true" ? 465 : 587),
      secure: secure === "true",
      user,
      password: required("SMTP_APP_PASSWORD"),
      recipient,
    },
  };
}
