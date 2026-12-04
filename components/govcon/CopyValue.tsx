"use client";

import { useEffect, useRef, useState } from "react";

/** A small "Copy" button for an identifier (UEI, CAGE). It renders only after the page is live in the browser:
 * with scripting off there is nothing to press, and the identifier itself is plain text beside it. */
export function CopyValue({ value, label, tone = "dark" }: { value: string; label: string; tone?: "dark" | "light" }) {
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setReady(typeof navigator !== "undefined" && !!navigator.clipboard);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  if (!ready) return null;

  return (
    <>
      <button
        type="button"
        aria-label={`Copy ${label}`}
        onClick={() => {
          navigator.clipboard
            .writeText(value)
            .then(() => {
              setDone(true);
              if (timer.current) clearTimeout(timer.current);
              timer.current = setTimeout(() => setDone(false), 2000);
            })
            .catch(() => {});
        }}
        className={`inline-flex min-h-[36px] min-w-[4.5rem] items-center justify-center rounded-lg border px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
          tone === "light"
            ? "border-line-strong text-stone hover:border-ink hover:text-ink focus-visible:outline-ink"
            : "border-white/20 text-haze hover:border-white/40 hover:text-moon focus-visible:outline-moon"
        }`}
      >
        {done ? "Copied" : "Copy"}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {done ? `${label} copied` : ""}
      </span>
    </>
  );
}
