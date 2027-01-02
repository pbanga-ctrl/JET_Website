// Seasonal New Year overlay. Dates live here so the campaign can be
// reused or switched off without hunting through the component:
//   - Change START/END (inclusive, America/Toronto calendar days) to reuse.
//   - Set END in the past, or remove <NewYearPopup /> from app/layout.tsx,
//     to take it down. After END the client renders nothing with no redeploy.
export const NEW_YEAR_POPUP = {
  startDate: "2026-12-31",
  endDate: "2027-01-31",
  timeZone: "America/Toronto",
  storageKey: "jet-ny-2027-dismissed",
  gifSrc: "/email/jet-new-year-2027.gif",
  gifAlt: "Happy New Year 2027 from JET Automation",
  gifWidth: 600,
  gifHeight: 330,
} as const;

export const NEW_YEAR_POPUP_DISMISS_EVENT = "jet-ny-2027-dismissed";

// Survives a blocked localStorage so Close still hides the overlay for this visit.
let dismissedThisSession = false;

/** Calendar date in the campaign timezone as YYYY-MM-DD. */
export function torontoDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: NEW_YEAR_POPUP.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isWithinNewYearPopupWindow(now: Date = new Date()): boolean {
  const today = torontoDateString(now);
  return today >= NEW_YEAR_POPUP.startDate && today <= NEW_YEAR_POPUP.endDate;
}

export function wasNewYearPopupDismissed(): boolean {
  if (dismissedThisSession) return true;
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(NEW_YEAR_POPUP.storageKey) === "1";
  } catch {
    return false;
  }
}

export function dismissNewYearPopup(): void {
  dismissedThisSession = true;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(NEW_YEAR_POPUP.storageKey, "1");
  } catch {
    // Storage can be blocked (private mode). Closing still hides it for this view.
  }
  window.dispatchEvent(new Event(NEW_YEAR_POPUP_DISMISS_EVENT));
}

export function subscribeToNewYearPopup(onChange: () => void) {
  window.addEventListener(NEW_YEAR_POPUP_DISMISS_EVENT, onChange);
  return () => window.removeEventListener(NEW_YEAR_POPUP_DISMISS_EVENT, onChange);
}

export function getNewYearPopupOpen() {
  return isWithinNewYearPopupWindow() && !wasNewYearPopupDismissed();
}

// Server and hydration snapshots stay closed so the overlay never appears
// in HTML, never mismatches, and never shifts layout on first paint.
export function getNewYearPopupOpenServer() {
  return false;
}
