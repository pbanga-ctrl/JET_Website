"use client";

// Big number in the "by the numbers" stats band. The server-rendered HTML
// already shows the final value so crawlers and no-JS clients read the real
// figure. When JavaScript runs, GSAP counts up from 0 to that target once
// the number scrolls into view, tweening a plain JS object and writing the
// rounded value into React state on every tick. StaticMetric below is the
// same visual treatment for a value that isn't a number to count (e.g. "24/7").
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

const NUMBER_CLASS =
  "font-mono text-[clamp(56px,9vw,112px)] font-medium leading-[0.95] tracking-[-0.02em] text-on-dark";

export function MetricCounter({
  target,
  suffix = "",
  label,
  delay = 0,
}: {
  target: number;
  suffix?: string;
  label: string;
  delay?: number;
}) {
  const numberRef = useRef<HTMLSpanElement>(null);
  // Start at the final value so the server HTML and the first client render
  // match. The layout effect below drops to 0 only when JavaScript runs.
  const [display, setDisplay] = useState(target);

  useGSAP(() => {
    const el = numberRef.current;
    if (!el) return;

    // Progressive enhancement: HTML already has the final number. Reset to
    // 0 only in the browser, then count up when the figure is on screen.
    setDisplay(0);

    const counter = { value: 0 };
    gsap.to(counter, {
      value: target,
      duration: 1.6,
      delay,
      ease: "power2.out",
      onUpdate: () => {
        setDisplay(Math.round(counter.value));
      },
      // Don't start counting until the number is actually visible, and
      // only ever run it once even if the user scrolls back up past it.
      scrollTrigger: {
        trigger: el,
        start: "top 85%",
        once: true,
      },
    });
  }, [target, delay]);

  return (
    <div className="border-t border-border-dark pt-4">
      <p className={NUMBER_CLASS}>
        <span ref={numberRef}>{display}</span>
        {suffix}
      </p>
      <p className="label-caps mt-3 text-on-dark-muted">{label}</p>
    </div>
  );
}

export function StaticMetric({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="border-t border-border-dark pt-4">
      <p className={NUMBER_CLASS}>{value}</p>
      <p className="label-caps mt-3 text-on-dark-muted">{label}</p>
    </div>
  );
}
