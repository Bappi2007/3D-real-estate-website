import nodemailer from "nodemailer";

export function createMailer({ host, port, secure, user, password, recipient }) {
  const transport = nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: !secure,
    auth: { user, pass: password },
    connectionTimeout: 5_000,
    greetingTimeout: 5_000,
    socketTimeout: 10_000,
  });

  return async function sendViewingRequest(fields) {
    const result = await transport.sendMail({
      from: { name: "Aurelis Residences", address: user },
      to: { address: recipient },
      replyTo: { address: fields.email },
      subject: fields.apartmentId
        ? `Viewing request for ${fields.apartmentId}`
        : "Viewing request",
      text: [
        `Received (UTC): ${new Date().toISOString()}`,
        `Name: ${fields.name}`,
        `Email: ${fields.email}`,
        `Phone: ${fields.phone}`,
        `Preferred date: ${fields.preferredDate}`,
        `Apartment: ${fields.apartmentId ?? "General enquiry"}`,
        "",
        fields.message,
      ].join("\n"),
    });

    return result.accepted.some((address) => address === recipient);
  };
}
