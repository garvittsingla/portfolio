"use client";

import { Snowflake } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { startSnow } from "./snow";

const preference = "portfolio_snow";

export function WinterSnow() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      let off = false;
      try {
        off = localStorage.getItem(preference) === "off";
      } catch {
        // Storage can be disabled. The switch still works for this visit.
      }
      setEnabled(!motion.matches && !off);
    };
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (enabled && layer.current) return startSnow(layer.current);
  }, [enabled]);

  if (enabled === null) return null;

  function toggle() {
    setEnabled(!enabled);
    try {
      localStorage.setItem(preference, enabled ? "off" : "on");
    } catch {
      // Keep the in-memory preference.
    }
  }

  return (
    <>
      {enabled && (
        <div
          aria-hidden="true"
          ref={layer}
          data-snow-layer=""
          className="fixed inset-0 z-[29] overflow-hidden pointer-events-none select-none"
        >
          <canvas className="absolute inset-0 size-full" />
        </div>
      )}
      <button
        type="button"
        aria-label="Snow"
        aria-pressed={enabled}
        onClick={toggle}
        className="group fixed right-3 sm:right-5 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-11 place-items-center cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-sky-600"
      >
        <span
          className={`relative grid size-9 -rotate-12 place-items-center rounded-full border bg-[#fffcf5] shadow-[1px_2px_4px_#493c2826] ring-2 ring-white dark:bg-neutral-900 dark:ring-neutral-800 motion-safe:transition-transform group-hover:rotate-6 ${enabled ? "border-dashed border-sky-600/60 text-sky-700 dark:text-sky-300" : "border-neutral-400/50 text-neutral-500"}`}
        >
          <Snowflake size={21} strokeWidth={1.7} />
          {!enabled && <span className="absolute h-0.5 w-6 rotate-45 bg-current" />}
        </span>
        <span className="pointer-events-none absolute right-full mr-1 w-max rounded-sm border border-black/10 bg-[#fff9e9] px-3 py-1.5 font-handwriting text-xs text-slate-700 shadow-sm opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
          {enabled ? "roll slowly, then stack two! · turn off" : "let it snow"}
        </span>
      </button>
    </>
  );
}
