# Loading and navigation quality

## Audit: 20 October 2026

The audit covered the built Worker, cold and cached page loads, gallery navigation,
VIEW/BACK transitions, image delivery, layout shifts, reduced motion, and small
viewports. It preserves the approved artwork, text, and normal page geometry.

### Findings and fixes

- Lossless source artwork was served directly. The painting and banners alone
  cost 1.5–1.9 MB per cold page. Astro now generates quality-85 WebP derivatives
  at build time. Banners have 768/1440/2172px candidates; gallery illustrations
  have 340/680/1020px candidates. Their `sizes` reflect the actual display and
  minimum-height cover crop. Original source files stay intact.
- Every gallery illustration loaded eagerly. They now use native lazy loading;
  browsers can still load neighboring items early according to their own distance
  and connection heuristics. No gallery observer or speculative page fetching is
  added. Product banners remain eager and high priority.
- The transition image pair always used the paper color, including on orange,
  charcoal, and yellow pages. Each layout now supplies its actual surface in the
  initial HTML, and transitions use that color. Privacy supplies cobalt.
- Native transitions could capture a product page before its banner loaded.
  Skipping cold transitions also produced an abrupt jump followed by a late image.
  VIEW now prepares and decodes only the explicitly chosen responsive banner,
  keeping the gallery visible and marking the link busy. Navigation then uses
  the browser cache and retains the slide and delayed BACK behavior on cold and
  cached visits. It does not download either banner on hover or page load.
  Modifier clicks, external destinations, and downloads remain native. Another
  link or leaving the document cancels a pending preparation. An eight-second
  failure bound prevents a stalled image from trapping a visitor; missing artwork
  then uses ordinary navigation as a last resort. Reduced motion still disables
  animation while receiving the same prepared image.
- Both layouts wait for the end-of-content marker before revealing their
  transition snapshot, using `rel="expect"`. This waits for HTML parsing, not
  image downloads. Browsers without support retain normal progressive rendering.
- VIEW was clipped in short landscape windows because the gallery intentionally
  has no vertical scroll. Below 550px tall, its gap contracts. At 450px tall or
  less and at least 520px wide, artwork sits beside the caption so VIEW fits.

### Measured image payload

Cold-cache Chromium, built Worker on localhost, 1440 × 1000 at 1× pixel density.
These are fetched WebP response-body bytes, rounded to decimal KB. They exclude
HTML, CSS, headers, and browser caching. They are not real-user timing results.

| Page                               |   Before |  After |
| ---------------------------------- | -------: | -----: |
| Home                               | 1,829 KB | 177 KB |
| Software, initial Diffuse viewport |   689 KB |  45 KB |
| e                                  | 1,930 KB | 128 KB |
| Diffuse                            | 1,495 KB |  26 KB |

The desktop gallery fetched the first two illustrations after the change, versus
all three before. At 390 × 844 and 2× density, the browser fetched all three
smaller variants, totaling 203 KB; native lazy loading is not a promise to fetch
only the currently visible item. Scrolling can download remaining variants.
Browsers choose larger sources on denser screens.

### Verified behavior and limits

Cold and warm VIEW/BACK flows were exercised for e and Diffuse, along with
Writing and Privacy navigation. Warm product flows used the intended vertical
animations and correct surface colors. After correcting the cold-load fallback,
VIEW was checked at desktop and 390px/2× with 200ms network latency and 192 KB/s
download throughput: the gallery remained visible while busy, the destination
image was complete before its snapshot, and the slide ran. Only one banner
response transferred bytes; the destination reused it from memory cache.
Reduced motion disabled native transitions and still received a ready image. e's return retained
`/products#e`. Focus, gallery drag and keyboard behavior, browser history,
and temporary note editing remain browser-native or locally enhanced.

The main pages were also measured at 390 × 844, 2× density, 150ms simulated
network latency, 96 KB/s download throughput, and 4× CPU slowdown. No layout
shifts were recorded on Home, Software, e, or Diffuse in those runs. Desktop
measurements also recorded zero layout shift. This does not establish performance
on every device or browser; Safari, Firefox, and deployed CDN latency require
separate checks. Smoothness on physical mobile devices remains a release check.

Hashed `/_astro/` files already receive one-year immutable cache headers. These
were verified against the Worker and retained. There is no new runtime image
service, tracking, third-party font, service worker, router dependency, or
automatic page prefetching in that earlier audit. The later visible-product policy
adds selective preparation as described below. Static diagrams add no media downloads or animation
loops. Privacy's progress updates are scheduled only while scrolling or settling.

## Follow-up: white flash and navigation continuity

The ordinary transition faded both root snapshots toward transparency, with
different durations and a delayed incoming fade. On Privacy → Home, sampled
frames showed the old snapshot at 0.16 opacity and the new one at 0.39,
exposing the light home canvas. The outgoing snapshot now stays opaque while
the new page fades in over the same 250ms interval. The blur, stationary header,
product slide, and reduced-motion opt-out remain.

The home header link now prepares the optimized painting on activation, using
the same bounded decode wait as product VIEW. Other pages do not download the
painting simply because the header contains that link. Product and home links
share the `data-navigation-*` image contract. Escape, another link, document
departure, and same-document history/fragment changes cancel pending navigation.
Privacy's contents links also regain a visible keyboard focus ring, inset so
the scrolling rail cannot clip it.

Production Chromium checks covered ten page types (Home, Software, e, Diffuse,
Wove, writing index, article, Privacy, unsubscribe, and a missing page) at
1440px, 390px, and 320px widths. Those runs had no document-width overflow,
broken visible images, or runtime exceptions. Sampled colored-page crossfades
kept the outgoing root at full opacity. A cold home click under 200ms latency
and 192 KB/s download throughput stayed on the current page until its painting
decoded. Cold e/Diffuse VIEW checks retained the slide and a single transferred
banner response; reduced motion disabled the animation.

Automated WCAG A/AA scans reported no violations on Privacy, e, or the writing
article. The latter two retained checks requiring manual review; this is not
an accessibility certification. Browser engines other than Chromium and
physical mobile devices remain unverified.

## Visible-product preparation replaces the earlier click-only policy

The earlier audit optimized transfer size too aggressively. Its lazy gallery and
click-only preparation are superseded: the three gallery illustrations now load
eagerly; the visible product prepares its responsive cover and destination after
200ms of settled selection. Native prerendering hints cover one same-origin page
at a time, with HTML prefetch as fallback. Header hover/focus prepares destinations,
and product pages prepare the gallery after their own cover decodes. Prerendered
pages do not recursively prepare more pages. Data Saver and 2G connections skip
speculation; explicit clicks still wait for the required artwork.

The current product is computed from visible card geometry, not the entry hash.
Scroll, resize, and history restoration update the fragment using `replaceState`
without moving the gallery. Cold clicks before preparation finishes retain the
image-ready fallback. A missing image can still escape to ordinary navigation;
a successfully loaded first visit must not routinely skip the slide.

In production Chromium with 200ms latency and 192 KB/s throughput, after 1.6s
on the loaded gallery, VIEW reached the incoming page in approximately 65–70ms
for e and Diffuse (desktop and 390px e). The previous click-only e run took
about 1.15s. Direct e → BACK also retained the reverse slide with its image
ready; it previously skipped it. These are individual simulated runs, not
production averages or promises for clicks before preparation finishes.
With prerender support disabled in the browser test, immediate VIEW and
direct-entry BACK still produced ready-image transitions. Geometry/hash checks
at 1440px and 390px followed e → Diffuse → Wove without adding history.
Reduced motion disabled animation. Unit checks cover Data Saver suppressing
speculation while keeping explicit navigation available.

## Maintenance

The subsequent release check found a development-only Writing outage: Vite's
optimized `astro:content` runtime disappeared beneath the live Cloudflare dev
Worker when validation reused its cache directory. `astro.config.mjs` now
isolates dependency caches by command and mode. The index and MDX article were
loaded before and after `./x check` with dev running; both remained HTTP 200.
Built-Worker index → article → index navigation also passed without browser
exceptions. The complete local gate passed (including 27 infrastructure, 11
behavior, and 19 route tests), and `npm audit` reported zero known vulnerabilities.
These checks do not deploy the site or verify live Cloudflare secrets and DNS.

Keep source artwork for editing, but deliver optimized derivatives with explicit
dimensions and accurate `sizes`. Eager-load only artwork needed for the page's
initial view. Do not hide a page until all media loads or add a fixed loading
delay to make an animation seem smooth. On an actual VIEW activation, retain the
readable gallery until the chosen cover is decoded. Never routinely discard the
animation just because this is the first visit. Keep a failure escape path for
an unavailable image.

Before changing navigation, check cold and cached loads, browser Back/Forward,
product fragments, failed artwork, keyboard navigation, reduced motion, and
short landscape windows against the built Worker. Development modules and HMR
are not production performance evidence. Use `npm test` for the image-readiness
and transition-direction regression tests, plus the checks in
[Development](development.md).
