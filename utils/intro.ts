/** Set in sessionStorage once the homepage's intro has played, so it plays once a browser session. */
export const PLAYED = "aro-intro";

/**
 * Runs before the first paint, from the root layout's <head>: on the
 * homepage, on a first visit and not under reduced motion, it marks
 * <html data-intro="run">, which shows the intro's layer and holds the page
 * back (app/(home)/components/intro.tsx, components/page.module.css). It
 * lives in the root layout because React warns about a <script> any
 * component renders in the browser, and the root layout never re-renders on
 * navigation; so a client navigation to the homepage never plays the intro.
 * If the page's script never loads, the mark comes off after 6s.
 */
export const BEFORE_PAINT = `try{if(location.pathname==="/"&&!sessionStorage.getItem("${PLAYED}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var h=document.documentElement;h.dataset.intro="run";setTimeout(function(){delete h.dataset.intro},6000)}}catch(e){}`;
