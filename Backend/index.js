import "elysia";
import { createApp } from "./src/app.js";
import { loadConfig } from "./src/lib/config.js";
import { createMailer } from "./src/services/mailer.js";

const config = loadConfig(process.env);

export default createApp({
  origin: config.origin,
  timezone: config.timezone,
  sendViewingRequest: createMailer(config.smtp),
});