"use client";

// Dismissible New Year overlay, mounted once in the root layout. The server
// snapshot is always closed, so crawlers and the first paint never see it.
// After hydration the browser checks the America/Toronto date window in
// lib/new-year-popup.ts and a localStorage dismissal flag, so the campaign
// ends on its own after the end date.
import { useCallback, useEffect, useId, useRef, useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/Button";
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
      className="fixed inset-0 z-[110] flex items-center justify-center bg-secondary/70 p-4"
      onClick={close}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative w-full max-w-[min(600px,92vw)] border border-border bg-surface shadow-[6px_6px_0_0_var(--color-border)] outline-none"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-3 sm:px-5">
          <h2
            id={titleId}
            className="text-[18px] font-bold leading-[1.25] sm:text-[20px]"
            style={{ color: "#1b3c8f" }}
          >
            Happy New Year from JET Automation
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close"
            className="shrink-0 text-on-surface-muted transition-colors hover:text-on-surface"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              aria-hidden
            >
              <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Plain <img>: Next/Image would re-encode the GIF and freeze the animation. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={NEW_YEAR_POPUP.gifSrc}
          alt={NEW_YEAR_POPUP.gifAlt}
          width={NEW_YEAR_POPUP.gifWidth}
          height={NEW_YEAR_POPUP.gifHeight}
          loading="lazy"
          decoding="async"
          className="h-auto w-full"
        />

        <div className="flex justify-center px-4 py-4 sm:px-5">
          <ButtonLink
            href="/services"
            variant="secondary"
            className="px-4 py-2 text-[11px] sm:px-5 sm:py-2.5"
            onClick={close}
          >
            Explore our services
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
