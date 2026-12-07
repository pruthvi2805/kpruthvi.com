const TO_EMAIL = "me@kpruthvi.com";
const FROM_EMAIL = "noreply@kpruthvi.com";
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method === "OPTIONS") {
    return handleOptions(request);
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, request);
  }

  if (!isAllowedOrigin(request)) {
    return jsonResponse({ error: "Origin not allowed" }, 403, request);
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json" }, 415, request);
  }

  let data;

  try {
    data = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON payload" }, 400, request);
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return jsonResponse({ error: "Invalid JSON payload" }, 400, request);
  }

  const validation = validateContactPayload(data);
  if (validation.honeypot) {
    return jsonResponse({ success: true, message: "Message sent successfully!" }, 200, request);
  }

  if (validation.error) {
    return jsonResponse({ error: validation.error }, 400, request);
  }

  if (!env.RESEND_API_KEY) {
    console.error("Missing RESEND_API_KEY secret");
    return jsonResponse({ error: "Email service is not configured" }, 500, request);
  }

  const emailSent = await sendEmail({
    ...validation.fields,
    resendApiKey: env.RESEND_API_KEY,
  });
  if (!emailSent) {
    return jsonResponse({ error: "Failed to send email. Please try again later." }, 500, request);
  }

  return jsonResponse({ success: true, message: "Message sent successfully!" }, 200, request);
}

function validateContactPayload(data) {
  const website = normalizeText(data.website);
  if (website) {
    return { honeypot: true };
  }

  const name = normalizeText(data.name);
  const email = normalizeEmail(data.email);
  const message = normalizeMessage(data.message);

  if (!name || !email || !message) {
    return { error: "All fields are required" };
  }

  if (
    name.length > MAX_NAME_LENGTH ||
    email.length > MAX_EMAIL_LENGTH ||
    message.length > MAX_MESSAGE_LENGTH
  ) {
    return { error: "One or more fields are too long" };
  }

  if (!isValidEmail(email)) {
    return { error: "Please enter a valid email address" };
  }

  return { fields: { name, email, message } };
}

function handleOptions(request) {
  if (!isAllowedOrigin(request)) {
    return new Response(null, { status: 403 });
  }

  return new Response(null, {
    status: 204,
    headers: corsHeaders(request),
  });
}

function isAllowedOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) {
    return true;
  }

  let url;

  try {
    url = new URL(origin);
  } catch {
    return false;
  }

  const allowedHosts = new Set([
    "www.kpruthvi.com",
    "kpruthvi.com",
    "localhost",
    "127.0.0.1",
  ]);

  if (allowedHosts.has(url.hostname)) {
    return true;
  }

  return url.hostname.endsWith(".pages.dev");
}

function corsHeaders(request) {
  const origin = request.headers.get("Origin");
  const headers = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };

  if (origin && isAllowedOrigin(request)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function jsonResponse(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(request),
    },
  });
}

async function sendEmail({ name, email, message, resendApiKey }) {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: `Portfolio Contact <${FROM_EMAIL}>`,
        to: [TO_EMAIL],
        reply_to: email,
        subject: `Portfolio Contact: ${name}`,
        html: buildEmailHtml({ name, email, message }),
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      console.error(`Resend API error: ${response.status}`);
    }

    return response.ok;
  } catch (error) {
    console.error("Resend API request failed:", error);
    return false;
  }
}

function buildEmailHtml({ name, email, message }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message);

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #007aff; margin-bottom: 24px;">New Contact Form Submission</h2>
      <div style="background: #f5f5f7; border-radius: 12px; padding: 20px; margin-bottom: 16px;">
        <p style="margin: 0 0 8px 0;"><strong>From:</strong> ${safeName}</p>
        <p style="margin: 0;"><strong>Email:</strong> <a href="mailto:${safeEmail}" style="color: #007aff;">${safeEmail}</a></p>
      </div>
      <div style="background: #ffffff; border: 1px solid #d2d2d7; border-radius: 12px; padding: 20px;">
        <p style="margin: 0 0 8px 0;"><strong>Message:</strong></p>
        <p style="margin: 0; white-space: pre-wrap;">${safeMessage}</p>
      </div>
    </div>
  `;
}

function normalizeText(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.replace(/\s+/g, " ").trim();
}

function normalizeMessage(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function normalizeEmail(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
