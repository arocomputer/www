import { useCallback, useState } from "react";
import { MenuIcon } from "./menu-icon";
import { useMenuLock } from "./menu-lock";

/** Mobile navigation for product pages outside the documentation workspace. */
export function SiteMenu() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useMenuLock(open, close, "#main, .e-footer");

  return (
    <div className="e-site-mobile-menu">
      <button
        className="e-site-menu-trigger"
        type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        aria-controls="mobile-site-navigation"
        onClick={() => setOpen((current) => !current)}
      >
        <MenuIcon open={open} />
      </button>
      <nav
        id="mobile-site-navigation"
        className="e-site-mobile-panel"
        aria-label="Main"
        hidden={!open}
      >
        <a href="/" onClick={close}>
          Home
        </a>
        <a href="/docs" onClick={close}>
          Docs
        </a>
        <a
          href="https://github.com/arocomputer/e"
          target="_blank"
          rel="noopener noreferrer"
          onClick={close}
        >
          GitHub
        </a>
      </nav>
    </div>
  );
}
