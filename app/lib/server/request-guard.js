/**
 * Shared protection for the public API routes. Server-only: never import this
 * from a "use client" file.
 */

const MAX_TRACKED_KEYS = 5000;
const buckets = new Map();

/**
 * Fixed-window rate limiter held in memory.
 *
 * Each server instance keeps its own counts, so on serverless hosting this
 * slows abuse down rather than enforcing an exact site-wide limit. Turnstile
 * (and the host's own firewall) are the stronger layers.
 *
 * Returns 0 when the request is allowed, otherwise the seconds to wait.
 */
export function rateLimit(key, { limit, windowMs }) {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (bucket && bucket.resetAt > now) {
    if (bucket.count >= limit) {
      return Math.ceil((bucket.resetAt - now) / 1000);
    }
    bucket.count += 1;
    return 0;
  }

  if (buckets.size >= MAX_TRACKED_KEYS) {
    for (const [k, b] of buckets) {
      if (b.resetAt <= now) buckets.delete(k);
    }
    // Still full of live entries: drop the oldest so memory stays bounded.
    if (buckets.size >= MAX_TRACKED_KEYS) {
      buckets.delete(buckets.keys().next().value);
    }
  }

  buckets.delete(key);
  buckets.set(key, { count: 1, resetAt: now + windowMs });
  return 0;
}

export function getClientIp(request) {
  const forwarded =
    request.headers.get("x-vercel-forwarded-for") ||
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    "";
  return forwarded.split(",")[0].trim() || "unknown";
}

/** Browsers always send Origin on a POST, so a missing one is refused too. */
export function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Reads the raw body, or returns null once it passes `maxBytes`. */
async function readLimitedBody(request, maxBytes) {
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  if (!request.body) return null;

  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

/**
 * Parses a multipart form upload, refusing anything larger than `maxBytes`.
 * Returns a plain object: text fields as strings, files as File objects.
 */
export async function readMultipartBody(request, maxBytes) {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data")) return null;

  const raw = await readLimitedBody(request, maxBytes);
  if (!raw) return null;

  try {
    const form = await new Response(raw, {
      headers: { "content-type": contentType },
    }).formData();
    const body = {};
    for (const [key, value] of form.entries()) {
      // Only the first value of a repeated field counts.
      if (!(key in body)) body[key] = value;
    }
    return body;
  } catch {
    return null;
  }
}

/** Parses a JSON object body, refusing anything larger than `maxBytes`. */
export async function readJsonBody(request, maxBytes = 16 * 1024) {
  const raw = await readLimitedBody(request, maxBytes);
  if (!raw) return null;

  try {
    const body = JSON.parse(raw.toString("utf8"));
    return body && typeof body === "object" && !Array.isArray(body)
      ? body
      : null;
  } catch {
    return null;
  }
}
