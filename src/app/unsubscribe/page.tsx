import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { verifyUnsubToken, unsubscribeEmail, maskEmail } from "@/lib/unsubscribe";

// Server Action + HMAC verification need Node crypto — pin the Node runtime.
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "Unsubscribe",
  description: "Manage your email preferences for Intuitum.",
  // A preferences page has no business in search results.
  robots: { index: false, follow: false },
};

const bodyText = "font-serif text-[0.9375rem] leading-[1.6] text-ink";
const mutedText = "font-serif text-[0.9375rem] leading-[1.6] text-ink-muted";
const monoAddr = "font-mono text-[0.8125rem] text-ink";
const inlineLink =
  "underline decoration-rule-strong underline-offset-4 transition-colors duration-150 hover:text-accent hover:decoration-accent";
const buttonClass =
  "inline-flex items-center justify-center rounded-[var(--radius)] bg-ink px-6 py-3 font-sans text-[0.9375rem] font-medium text-paper transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40";

// The unsubscribe itself happens here, on POST — never on the GET that renders
// the page. Email security scanners and link prefetchers fire GETs, so acting on
// GET would silently unsubscribe people who never clicked. The page shows a
// confirm button; this action runs only when they submit it.
async function confirmUnsubscribe(formData: FormData) {
  "use server";
  const token = String(formData.get("token") || "");
  const email = verifyUnsubToken(token);
  if (!email) redirect("/unsubscribe?state=invalid");
  const result = await unsubscribeEmail(email);
  const q = `token=${encodeURIComponent(token)}`;
  redirect(result.ok ? `/unsubscribe?${q}&state=done` : `/unsubscribe?${q}&state=error`);
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main>
      <div className="mx-auto w-full lg:mx-0" style={{ maxWidth: "824px" }}>
        <div className="mx-[var(--page-margin)] min-h-svh border-x border-rule lg:mx-[52px]">
          <div
            className="overflow-x-clip"
            style={{
              paddingInline: "clamp(20px, 3vw, 40px)",
              paddingBlock: "clamp(64px, 9vw, 120px)",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; state?: string }>;
}) {
  const { token, state } = await searchParams;
  const email = verifyUnsubToken(token);
  const who = email ? maskEmail(email) : "your address";

  if (state === "done") {
    return (
      <Shell>
        <h1 className="t-page">You&rsquo;re unsubscribed</h1>
        <p className={`${bodyText} mt-8`}>
          <span className={monoAddr}>{who}</span> won&rsquo;t receive further
          marketing email from Intuitum. Changes can take up to 48 hours to take
          full effect.
        </p>
        <p className={`${mutedText} mt-4`}>
          Essential messages tied to your account or security may still be sent.
          Changed your mind?{" "}
          <Link href="/contact" className={inlineLink}>
            Get in touch
          </Link>
          .
        </p>
      </Shell>
    );
  }

  if (state === "error") {
    return (
      <Shell>
        <h1 className="t-page">Something went wrong</h1>
        <p className={`${bodyText} mt-8`}>
          We couldn&rsquo;t update your preferences just now. Please email{" "}
          <a href="mailto:hi@intuitum.xyz" className={inlineLink}>
            hi@intuitum.xyz
          </a>{" "}
          and we&rsquo;ll remove you right away.
        </p>
      </Shell>
    );
  }

  if (!email) {
    return (
      <Shell>
        <h1 className="t-page">This link isn&rsquo;t valid</h1>
        <p className={`${bodyText} mt-8`}>
          This unsubscribe link is missing or has expired. Please use the link in
          a recent email, or email{" "}
          <a href="mailto:hi@intuitum.xyz" className={inlineLink}>
            hi@intuitum.xyz
          </a>{" "}
          and we&rsquo;ll take care of it.
        </p>
      </Shell>
    );
  }

  // Valid token, not yet confirmed — ask before acting.
  return (
    <Shell>
      <h1 className="t-page">Unsubscribe</h1>
      <p className={`${bodyText} mt-8`}>
        Stop sending marketing email to{" "}
        <span className={monoAddr}>{who}</span>? You can resubscribe anytime by
        reaching out.
      </p>
      <form action={confirmUnsubscribe} className="mt-10">
        <input type="hidden" name="token" value={token} />
        <button type="submit" className={buttonClass}>
          Confirm unsubscribe
        </button>
      </form>
      <p className={`${mutedText} mt-6`}>
        Not you, or didn&rsquo;t mean to open this? You can safely close this
        page — nothing changes until you confirm.
      </p>
    </Shell>
  );
}
