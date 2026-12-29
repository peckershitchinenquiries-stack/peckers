/** Fired on a form after a failed send so SpamGuard can issue a fresh token. */
export const SPAM_GUARD_RESET_EVENT = "peckers:spam-guard-reset";

/**
 * Posts a form to one of our own /api/forms routes. `form` is the <form>
 * element, which holds the hidden SpamGuard fields. Throws an Error whose
 * message is safe to show to the visitor.
 *
 * `payload` is a plain object, sent as JSON, or a FormData, sent as a
 * multipart upload (for forms with a file in them).
 */
export async function submitForm(path, form, payload, fallbackMessage) {
  const hidden = new FormData(form);
  const trap = hidden.get("contact_me_by_fax") || "";
  const turnstileToken = hidden.get("cf-turnstile-response") || "";

  let request;
  if (payload instanceof FormData) {
    payload.set("trap", trap);
    payload.set("turnstileToken", turnstileToken);
    // The browser sets the multipart Content-Type, boundary included.
    request = { method: "POST", body: payload };
  } else {
    request = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, trap, turnstileToken }),
    };
  }

  let response;
  try {
    response = await fetch(path, request);
  } catch {
    form.dispatchEvent(new Event(SPAM_GUARD_RESET_EVENT));
    throw new Error(fallbackMessage);
  }

  if (!response.ok) {
    form.dispatchEvent(new Event(SPAM_GUARD_RESET_EVENT));
    const result = await response.json().catch(() => null);
    throw new Error(result?.error || fallbackMessage);
  }
}
