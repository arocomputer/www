/** Serve the maintained e installer without keeping a second copy in the website. */
export const prerender = false;

/**
 * Proxy the installer from the e repository: a shell script as UTF-8 plain
 * text cached for five minutes, or a 502 that caches nothing when upstream
 * fails or answers with anything that is not a `#!/bin/sh` script.
 */
export async function GET(): Promise<Response> {
  try {
    const upstream = await fetch(
      "https://raw.githubusercontent.com/arocomputer/e/main/install.sh",
      { cf: { cacheTtl: 300 }, signal: AbortSignal.timeout(10000) },
    );
    if (!upstream.ok) throw new Error("Installer unavailable");
    const script = await upstream.text();
    if (!script.startsWith("#!/bin/sh\n")) throw new Error("Invalid installer");
    return new Response(script, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(
      "Installer temporarily unavailable. Please try again.\n",
      {
        status: 502,
        headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" },
      },
    );
  }
}
