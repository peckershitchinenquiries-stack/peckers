"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { HIRING_BAR, getOpenJobs } from "../lib/jobs";

// Where "this visitor closed the bar" is kept. Session storage, so it comes
// back on their next visit, and stores nothing once the browser is closed.
const STORAGE_KEY = "peckers_hiring_bar_dismissed";
const CHANGE_EVENT = "peckers:hiring-bar-dismissed";

function readDismissed() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === HIRING_BAR.version;
  } catch {
    return false; // storage unavailable (e.g. Safari private mode)
  }
}

function subscribe(onChange) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function dismiss() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, HIRING_BAR.version);
  } catch {
    /* fall through: the bar still hides for this page view */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * The thin "We're hiring" bar above the navigation on every page. Edit or
 * switch it off in app/lib/jobs.js. It hides itself once no job is open.
 */
export default function HiringBar() {
  // The server can't see session storage, so it always draws the bar; the
  // browser then hides it for a visitor who already closed it.
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => false);

  if (!HIRING_BAR.enabled || dismissed || getOpenJobs().length === 0) {
    return null;
  }

  return (
    <aside
      aria-label="Job openings"
      className="relative w-full bg-peckers-gold text-black font-sans"
    >
      <Link
        href={HIRING_BAR.href}
        className="group flex items-center justify-center gap-x-2 gap-y-0.5 flex-wrap text-center px-12 py-2 text-[13px] md:text-sm font-semibold leading-snug hover:underline underline-offset-2 focus-visible:underline"
      >
        <span>{HIRING_BAR.message}</span>
        <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wide">
          {HIRING_BAR.linkLabel}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </span>
      </Link>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Close the job openings message"
        className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-full hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-black"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </aside>
  );
}
