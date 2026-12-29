/**
 * Everything the public form routes share: abuse checks first, then validation,
 * then delivery through Resend (email) and Google Sheets. Server-only.
 */

import { NextResponse } from "next/server";
import {
  getClientIp,
  isSameOrigin,
  rateLimit,
  readJsonBody,
} from "./request-guard";

const UPSTREAM_TIMEOUT_MS = 10_000;
// The domain must be verified in Resend. The address doesn't need an inbox.
const EMAIL_FROM = "Peckers Website <website@peckerschicken.co.uk>";
// Per form and per IP address. Several customers can share one address (mobile
// networks, offices), so this leaves room for more than one of them.
const RATE_LIMIT = { limit: 10, windowMs: 10 * 60 * 1000 };

const fail = (error, status, headers) =>
  NextResponse.json({ error }, { status, headers });

/**
 * Checks the Cloudflare Turnstile token. Turnstile is off until BOTH
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY are set, so the forms
 * keep working before the keys exist.
 */
async function passesTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return true;
  if (typeof token !== "string" || !token || token.length > 2048) return false;

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret,
          response: token,
          ...(ip !== "unknown" && { remoteip: ip }),
        }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      },
    );
    const result = await response.json();
    return result.success === true;
  } catch (error) {
    console.error("[forms] Turnstile check failed:", error.message);
    return false;
  }
}

/**
 * Builds a POST route handler.
 *
 * `validate(body)` returns (or resolves to) { data } or { error }.
 * `deliver(data)` resolves to true once the message is safely sent.
 * `readBody(request)` parses the request; JSON by default. Pass one for forms
 * that upload a file.
 */
export function createFormHandler({
  name,
  validate,
  deliver,
  failureMessage,
  readBody = readJsonBody,
}) {
  return async function POST(request) {
    if (!isSameOrigin(request)) return fail("Request not allowed.", 403);

    const body = await readBody(request);
    if (!body) return fail("Invalid request.", 400);

    // Honeypot: people never see this field. Answer as if it worked so a bot
    // has nothing to learn from.
    if (body.trap) return NextResponse.json({ ok: true });

    const { data, error } = await validate(body);
    if (error) return fail(error, 400);

    // Counted only once the details are valid, so a customer correcting a
    // mistake is never locked out. Before Turnstile, so those calls are capped.
    const ip = getClientIp(request);
    const retryAfter = rateLimit(`form:${name}:${ip}`, RATE_LIMIT);
    if (retryAfter) {
      return fail(
        "Too many attempts. Please wait a few minutes and try again.",
        429,
        { "Retry-After": String(retryAfter) },
      );
    }

    if (!(await passesTurnstile(body.turnstileToken, ip))) {
      return fail("Spam check failed. Please try again.", 403);
    }

    const delivered = await deliver(data);
    return delivered
      ? NextResponse.json({ ok: true })
      : fail(failureMessage, 502);
  };
}

/**
 * Sends an email through Resend. `to` is one address or a list of them.
 * `fields` is a { label: value } object, listed in the message in that order.
 * `attachments` is an optional list of { filename, content } with the content
 * as base64. `apiKey` and `from` let one form send through a different Resend
 * account; they default to RESEND_API_KEY and the main website address.
 * Resolves to true only if Resend accepted it.
 */
export async function sendEmail({
  to,
  subject,
  fields,
  replyTo,
  attachments,
  apiKey = process.env.RESEND_API_KEY,
  from = EMAIL_FROM,
}) {
  const recipients = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (!apiKey || recipients.length === 0) {
    console.error(
      `[forms] Email not sent: ${apiKey ? "no recipient is configured for this form" : "RESEND_API_KEY is not set"}.`,
    );
    return false;
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // Resend refuses requests that have no User-Agent.
        "User-Agent": "peckers-website/1.0",
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject,
        // Plain text, so nothing a visitor types can act as HTML.
        text: Object.entries(fields)
          .map(([label, value]) => `${label}: ${value || "Not given"}`)
          .join("\n"),
        ...(replyTo && { reply_to: replyTo }),
        ...(attachments?.length && { attachments }),
      }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (response.ok) return true;
    const result = await response.json().catch(() => null);
    console.error(
      `[forms] Resend refused the message (${response.status}):`,
      result?.message || "no reason given",
    );
  } catch (error) {
    console.error("[forms] Resend request failed:", error.message);
  }
  return false;
}

/**
 * Google Sheets runs any cell that starts with one of these as a formula. A
 * leading apostrophe makes it plain text (Sheets doesn't display it).
 */
function sheetSafe(value) {
  return typeof value === "string" && /^[=+\-@]/.test(value)
    ? `'${value}`
    : value;
}

/** Adds a row through the Google Apps Script web app. */
export async function appendToSheet(url, row) {
  if (!url) {
    console.warn("[forms] No Google Sheet URL is configured for this form.");
    return false;
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      // What browsers actually sent before, since no-cors blocks JSON types.
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(
        Object.fromEntries(
          Object.entries(row).map(([key, value]) => [key, sheetSafe(value)]),
        ),
      ),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (response.ok) return true;
    console.error(`[forms] Google Sheets responded ${response.status}`);
  } catch (error) {
    console.error("[forms] Google Sheets request failed:", error.message);
  }
  return false;
}

/** Timestamp for the Sheet, in UK time whatever timezone the server is in. */
export function ukTimestamp() {
  return new Date().toLocaleString("en-GB", { timeZone: "Europe/London" });
}
