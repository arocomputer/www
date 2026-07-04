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

// The <html data-theme> attribute is what actually drives the palette (via
// color-scheme in globals.css); localStorage is just the persisted choice.
function applyTheme(next: Theme) {
  const root = document.documentElement;
  if (next === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", next);
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Cross-tab changes: only the tab that clicked ran setTheme, so this tab must
  // re-apply the stored choice to its own <html> — otherwise the control
  // re-renders (accent moves) while the page keeps its old palette.
  const onStorage = () => {
    applyTheme(readTheme());
    onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function setTheme(next: Theme) {
  applyTheme(next);
  if (next === "system") localStorage.removeItem("theme");
  else localStorage.setItem("theme", next);
  listeners.forEach((fn) => fn());
}

const options: { value: Theme; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const optionBase =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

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
                  ? `${optionBase} text-accent`
                  : `${optionBase} text-ink-muted transition-colors duration-150 hover:text-ink`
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
