/** Serve the maintained e installer without keeping a second copy in the website. */
export async function GET() {
  try {
    const upstream = await fetch(
      "https://raw.githubusercontent.com/intuitums/e/main/install.sh",
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(10000) },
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
