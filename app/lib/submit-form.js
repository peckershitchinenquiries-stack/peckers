/** Fired on a form after a failed send so SpamGuard can issue a fresh token. */
export const SPAM_GUARD_RESET_EVENT = "peckers:spam-guard-reset";

/**
 * Posts a form to one of our own /api/forms routes. `form` is the <form>
 * element, which holds the hidden SpamGuard fields. Throws an Error whose
 * message is safe to show to the visitor.
 */
export async function submitForm(path, form, payload, fallbackMessage) {
  const hidden = new FormData(form);
  let response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        trap: hidden.get("contact_me_by_fax") || "",
        turnstileToken: hidden.get("cf-turnstile-response") || "",
      }),
    });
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
