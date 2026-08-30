"use client";

/** Light/dark toggle. Flips the `dark` class on <html>, persists the choice,
 *  and pings `resize` so canvas artwork (ParticleLogo) resamples its ink
 *  color. Which icon shows is pure CSS on the `dark` class, so server and
 *  client markup always agree — no hydration state. */
export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Storage can be unavailable (private mode); the class still flips for
      // this page view.
    }
    // Canvas artwork samples colors on resize — nudge it after the flip.
    window.dispatchEvent(new Event("resize"));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle color theme"
      className="flex size-9 items-center justify-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-paper-sunken hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
    >
      {/* Moon shows in light (switch to dark); sun shows in dark. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="size-[1.05rem] dark:hidden"
      >
        <path
          d="M16.5 12.5A7 7 0 0 1 7.5 3.5a7 7 0 1 0 9 9Z"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="hidden size-[1.05rem] dark:block"
      >
        <circle cx="10" cy="10" r="3.5" />
        <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M15.8 4.2l-1.4 1.4M5.6 14.4l-1.4 1.4" />
      </svg>
    </button>
  );
}
