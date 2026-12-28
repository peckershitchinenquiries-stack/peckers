"use client";

import { useEffect, useRef } from "react";
import { SPAM_GUARD_RESET_EVENT } from "../lib/submit-form";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise = null;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = () => resolve(window.turnstile);
      script.onerror = () => {
        scriptPromise = null;
        script.remove();
        reject(new Error("Turnstile failed to load"));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

/**
 * Spam protection for a public form. Place it inside the <form>.
 *
 * Always adds a hidden trap field that only bots fill in. When
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY is set it also runs Cloudflare Turnstile,
 * which stays invisible unless a visitor looks suspicious.
 */
export default function SpamGuard() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!SITE_KEY) return;
    const container = containerRef.current;
    const form = container?.closest("form");
    let widgetId = null;
    let cancelled = false;

    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !container) return;
        widgetId = turnstile.render(container, {
          sitekey: SITE_KEY,
          theme: "dark",
          appearance: "interaction-only",
        });
      })
      .catch((error) => console.error(error.message));

    // A token only works once, so get a new one after a failed attempt.
    const reset = () => {
      if (widgetId) window.turnstile.reset(widgetId);
    };
    form?.addEventListener(SPAM_GUARD_RESET_EVENT, reset);

    return () => {
      cancelled = true;
      form?.removeEventListener(SPAM_GUARD_RESET_EVENT, reset);
      if (widgetId) window.turnstile.remove(widgetId);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-10000px",
          width: "1px",
          height: "1px",
          overflow: "hidden",
        }}
      >
        <label>
          Leave this field empty
          <input
            type="text"
            name="contact_me_by_fax"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </label>
      </div>
      {SITE_KEY && <div ref={containerRef} />}
    </>
  );
}
