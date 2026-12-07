import { createApp } from "./app.js";
import { loadConfig } from "./lib/config.js";
import { MAX_BODY_BYTES } from "./routes/contact.js";
import { createMailer } from "./services/mailer.js";

let config;
try {
  config = loadConfig(process.env);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

createApp({
  origin: config.origin,
  timezone: config.timezone,
  sendViewingRequest: createMailer(config.smtp),
}).listen({
  hostname: config.host,
  port: config.port,
  maxRequestBodySize: MAX_BODY_BYTES,
}, () => console.info(`Aurelis API listening on port ${config.port}`));
