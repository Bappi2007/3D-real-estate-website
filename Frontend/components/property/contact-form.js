"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { contactFields, propertyDate, sendViewingRequest, submissionTimeoutMs, validateContact } from "@/lib/contact";

const subscribe = () => () => {};
const browserSnapshot = () => true;
const serverSnapshot = () => false;

const fields = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", maxLength: 100 },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", maxLength: 254 },
  { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel", maxLength: 20 },
  { name: "preferredDate", label: "Preferred date", type: "date" },
  { name: "message", label: "Message", maxLength: 2000 },
];

export default function ContactForm({ endpoint, apartmentId, timezone, initialDate }) {
  const hydrated = useSyncExternalStore(subscribe, browserSnapshot, serverSnapshot);
  const inFlight = useRef(null);
  const confirmation = useRef(null);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [phase, setPhase] = useState("idle");
  const sending = phase === "sending";

  useEffect(() => () => {
    const controller = inFlight.current;
    inFlight.current = null;
    controller?.abort();
  }, []);

  useEffect(() => {
    if (phase === "success") confirmation.current?.focus();
  }, [phase]);

  function clearCorrectedField(event) {
    const name = event.target.name;
    if (!errors[name]) return;

    const payload = contactFields(new FormData(event.currentTarget), apartmentId);
    if (validateContact(payload, propertyDate(timezone))[name]) return;

    setErrors((current) => {
      const remaining = { ...current };
      delete remaining[name];
      return remaining;
    });
  }

  async function submit(event) {
    event.preventDefault();
    if (!endpoint || inFlight.current || phase !== "idle") return;

    const form = event.currentTarget;
    const payload = contactFields(new FormData(form), apartmentId);
    const validation = validateContact(payload, propertyDate(timezone));
    const firstInvalid = Object.keys(validation)[0];
    setErrors(validation);

    if (firstInvalid) {
      setFeedback(null);
      requestAnimationFrame(() => form.elements.namedItem(firstInvalid)?.focus());
      return;
    }

    const controller = new AbortController();
    inFlight.current = controller;
    setFeedback(null);
    setPhase("sending");
    const timeout = setTimeout(() => controller.abort(), submissionTimeoutMs);

    try {
      const result = await sendViewingRequest(endpoint, payload, controller.signal);
      if (inFlight.current !== controller) return;
      if (result.success) {
        setPhase("success");
      } else {
        setFeedback(result.error);
        setPhase("idle");
      }
    } catch {
      if (inFlight.current !== controller) return;
      setFeedback(controller.signal.aborted
        ? "The request timed out before we could confirm delivery. Wait before trying again to avoid sending it twice."
        : "We couldn’t reach the viewing service. Wait before trying again in case your request reached us.");
      setPhase("idle");
    } finally {
      clearTimeout(timeout);
      if (inFlight.current === controller) inFlight.current = null;
    }
  }

  if (phase === "success") {
    return (
      <section className="viewing-card viewing-confirmation" tabIndex={-1} ref={confirmation} aria-labelledby="viewing-confirmation-title">
        <h2 id="viewing-confirmation-title">Viewing request sent</h2>
        <p>We’ll use the contact details you provided to follow up about your preferred date.</p>
      </section>
    );
  }

  return (
    <form className="viewing-card viewing-form" method="post" noValidate aria-labelledby="viewing-form-title" onChange={clearCorrectedField} onSubmit={submit}>
      <h2 id="viewing-form-title">Your details</h2>
      {!endpoint && <p role="alert" className="viewing-error">The viewing request form is temporarily unavailable.</p>}
      <fieldset disabled={!hydrated || !endpoint || sending} aria-busy={sending}>
        <div className="viewing-fields">
          {fields.map(({ name, label, type, autoComplete, maxLength }) => {
            const id = "viewing-" + name;
            const fieldProps = {
              id, name, required: true, maxLength,
              "aria-invalid": errors[name] ? true : undefined,
              "aria-describedby": errors[name] ? id + "-error" : undefined,
            };

            return (
              <div className="viewing-field" data-wide={name === "message"} key={name}>
                <label htmlFor={id}>{label}</label>
                {name === "message" ? (
                  <textarea {...fieldProps} rows={5} />
                ) : (
                  <input {...fieldProps} type={type} autoComplete={autoComplete} min={name === "preferredDate" ? initialDate : undefined} />
                )}
                {errors[name] && <p className="viewing-error" id={id + "-error"}>{errors[name]}</p>}
              </div>
            );
          })}
        </div>
        <div className="viewing-actions">
          <button className="primary-link" type="submit">
            {sending ? "Sending request…" : "Send viewing request"} <span aria-hidden="true">↗</span>
          </button>
        </div>
      </fieldset>
      <p className="sr-only" role="status">{sending ? "Sending your viewing request." : ""}</p>
      {Object.keys(errors).length > 0 && (
        <p className="viewing-error viewing-feedback" role="alert">Check the highlighted fields and try again.</p>
      )}
      {feedback && <p className="viewing-error viewing-feedback" role="alert">{feedback}</p>}
    </form>
  );
}
