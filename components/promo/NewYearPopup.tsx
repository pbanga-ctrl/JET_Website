"use client";

// Dismissible New Year overlay, mounted once in the root layout. The server
// snapshot is always closed, so crawlers and the first paint never see it.
// After hydration the browser checks the America/Toronto date window in
// lib/new-year-popup.ts and a localStorage dismissal flag, so the campaign
// ends on its own after the end date. Chrome is intentionally off-theme:
// a festive navy/gold card rather than the site's square Blueprint Signal look.
import { useCallback, useEffect, useId, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  NEW_YEAR_POPUP,
  dismissNewYearPopup,
  getNewYearPopupOpen,
  getNewYearPopupOpenServer,
  subscribeToNewYearPopup,
} from "@/lib/new-year-popup";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export function NewYearPopup() {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const open = useSyncExternalStore(
    subscribeToNewYearPopup,
    getNewYearPopupOpen,
    getNewYearPopupOpenServer
  );

  const close = useCallback(() => {
    dismissNewYearPopup();
  }, []);

  useEffect(() => {
    if (!open) return;

    previouslyFocused.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => !el.hasAttribute("disabled") && el.tabIndex !== -1
      );
      if (items.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused.current?.focus?.();
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      className="ny-popup-backdrop fixed inset-0 z-[110] flex items-center justify-center p-4 backdrop-blur-[10px]"
      onClick={close}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="ny-popup-card relative w-full max-w-[min(600px,92vw)] overflow-hidden outline-none"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="ny-popup-accents" aria-hidden="true">
          <span className="ny-sparkle ny-sparkle-a" />
          <span className="ny-sparkle ny-sparkle-b" />
          <span className="ny-sparkle ny-sparkle-c" />
          <span className="ny-sparkle ny-sparkle-d" />
          <span className="ny-confetti ny-confetti-a" />
          <span className="ny-confetti ny-confetti-b" />
          <span className="ny-confetti ny-confetti-c" />
          <svg className="ny-gear ny-gear-tl" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.4" />
            <path
              d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <svg className="ny-gear ny-gear-br" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.4" />
            <path
              d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close"
          className="ny-popup-close absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center text-white"
        >
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden
          >
            <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
          </svg>
        </button>

        <div className="relative px-4 pb-5 pt-6 sm:px-6 sm:pb-6 sm:pt-7">
          <p className="ny-popup-eyebrow pr-10 text-center">Happy New Year</p>
          <h2
            id={titleId}
            className="mt-2 px-2 text-center text-[20px] font-bold leading-[1.25] text-white sm:text-[24px]"
          >
            Cheers to 2027 from JET Automation
          </h2>

          <div className="ny-popup-frame mt-4">
            {/* Plain <img>: Next/Image would re-encode the GIF and freeze the animation. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={NEW_YEAR_POPUP.gifSrc}
              alt={NEW_YEAR_POPUP.gifAlt}
              width={NEW_YEAR_POPUP.gifWidth}
              height={NEW_YEAR_POPUP.gifHeight}
              loading="lazy"
              decoding="async"
              className="ny-popup-gif h-auto w-full"
            />
          </div>

          <div className="mt-5 flex justify-center">
            <Link href="/services" className="ny-popup-cta" onClick={close}>
              Explore our services
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
