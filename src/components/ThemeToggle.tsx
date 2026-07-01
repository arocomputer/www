"use client";

import { Fragment, useSyncExternalStore } from "react";

type Theme = "system" | "light" | "dark";

// A tiny external store over localStorage + the <html data-theme> attribute.
// useSyncExternalStore is the blessed way to read it: no setState-in-effect, and
// getServerSnapshot pins "system" so the server and first client render agree.
const listeners = new Set<() => void>();

function readTheme(): Theme {
  if (typeof localStorage === "undefined") return "system";
  const t = localStorage.getItem("theme");
  return t === "light" || t === "dark" ? t : "system";
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Cross-tab changes; same-tab changes are pushed manually from setTheme.
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function setTheme(next: Theme) {
  const root = document.documentElement;
  if (next === "system") {
    root.removeAttribute("data-theme");
    localStorage.removeItem("theme");
  } else {
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  }
  listeners.forEach((fn) => fn());
}

const options: { value: Theme; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

/**
 * Theme control — three plain text choices. The active one is the accent;
 * the palette itself is driven by `color-scheme` + `light-dark()` in
 * globals.css. A tiny inline script in layout.tsx applies the stored choice
 * before paint, so there's no flash on load.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "system");

  return (
    <div role="group" aria-label="Theme" className="flex items-center gap-2.5 font-mono text-[0.8125rem]">
      {options.map((o, i) => {
        const active = theme === o.value;
        return (
          <Fragment key={o.value}>
            {i > 0 && (
              <span className="text-ink-faint" aria-hidden="true">
                /
              </span>
            )}
            <button
              type="button"
              onClick={() => setTheme(o.value)}
              aria-pressed={active}
              className={
                active
                  ? "text-accent"
                  : "text-ink-muted transition-colors duration-150 hover:text-ink"
              }
            >
              {o.label}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
