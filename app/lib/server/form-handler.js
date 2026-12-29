/**
 * Everything the public form routes share: abuse checks first, then validation,
 * then delivery to FormSubmit (email) and Google Sheets. Server-only.
 */

import { NextResponse } from "next/server";
import {
  getClientIp,
  isSameOrigin,
  rateLimit,
  readJsonBody,
} from "./request-guard";

const UPSTREAM_TIMEOUT_MS = 10_000;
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
 * `validate(body)` returns { data } or { error }.
 * `deliver(data, request)` resolves to true once the message is safely sent.
 */
export function createFormHandler({ name, validate, deliver, failureMessage }) {
  return async function POST(request) {
    if (!isSameOrigin(request)) return fail("Request not allowed.", 403);

    const body = await readJsonBody(request);
    if (!body) return fail("Invalid request.", 400);

    // Honeypot: people never see this field. Answer as if it worked so a bot
    // has nothing to learn from.
    if (body.trap) return NextResponse.json({ ok: true });

    const { data, error } = validate(body);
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

    const delivered = await deliver(data, request);
    return delivered
      ? NextResponse.json({ ok: true })
      : fail(failureMessage, 502);
  };
}

/** Sends an email through FormSubmit. Resolves to true only if it accepted it. */
export async function sendEmail(recipient, fields, request) {
  if (!recipient) {
    console.error("[forms] No recipient email is configured for this form.");
    return false;
  }
  // FormSubmit only accepts posts that appear to come from a web page, so pass
  // on the same details the visitor's browser used to send it directly.
  const origin = request.headers.get("origin");
  try {
    const response = await fetch(
      `https://formsubmit.co/ajax/${recipient}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Origin: origin,
          Referer: `${origin}/`,
          "User-Agent": request.headers.get("user-agent") || "Mozilla/5.0",
        },
        body: JSON.stringify({ ...fields, _captcha: "false" }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      },
    );
    const result = await response.json().catch(() => null);
    // FormSubmit can answer 200 with success: "false".
    if (response.ok && String(result?.success) === "true") return true;
    console.error(
      `[forms] FormSubmit refused the message (${response.status}):`,
      result?.message || "no reason given",
    );
  } catch (error) {
    console.error("[forms] FormSubmit request failed:", error.message);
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
