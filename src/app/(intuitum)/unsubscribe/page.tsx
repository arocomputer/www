import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageFrame } from "@/app/(intuitum)/_components/reading-frame";
import {
  verifyUnsubToken,
  unsubscribeEmail,
  maskEmail,
  signUnsubReceipt,
  verifyUnsubReceipt,
} from "@/lib/email/unsubscribe";
import {
  bodyText,
  inlineLink,
  buttonClass,
} from "@/app/(intuitum)/_components/text-styles";

// Server Action + HMAC verification need Node crypto — pin the Node runtime.
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "Unsubscribe",
  description: "Manage your email preferences for Intuitum.",
  // A preferences page has no business in search results.
  robots: { index: false, follow: false },
};

const mutedText = "t-body text-ink-muted";
const monoAddr = "font-mono text-ink";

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
  const receipt = encodeURIComponent(signUnsubReceipt(token));
  redirect(
    result.ok
      ? `/unsubscribe?${q}&state=done&receipt=${receipt}`
      : `/unsubscribe?${q}&state=error`,
  );
}

type UnsubscribePageProps = {
  searchParams: Promise<{ token?: string; state?: string; receipt?: string }>;
};

/** Confirm signed unsubscribe requests without changing consent on GET. */
export default async function UnsubscribePage({
  searchParams,
}: UnsubscribePageProps) {
  const { token, state, receipt } = await searchParams;
  const email = verifyUnsubToken(token);
  const who = email ? maskEmail(email) : "your address";

  if (!email) {
    return (
      <PageFrame>
        <h1 className="t-page">This link isn&rsquo;t valid</h1>
        <p className={`${bodyText} mt-8`}>
          This unsubscribe link is missing or has expired. Please use the link
          in a recent email, or email{" "}
          <a href="mailto:contact@intuitum.sh" className={inlineLink}>
            contact@intuitum.sh
          </a>{" "}
          and we&rsquo;ll take care of it.
        </p>
      </PageFrame>
    );
  }

  if (state === "done" && verifyUnsubReceipt(token, receipt)) {
    return (
      <PageFrame>
        <h1 className="t-page">You&rsquo;re unsubscribed</h1>
        <p className={`${bodyText} mt-8`}>
          <span className={monoAddr}>{who}</span> won&rsquo;t receive further
          marketing email from Intuitum. Changes can take up to 48 hours to take
          full effect.
        </p>
        <p className={`${mutedText} mt-4`}>
          Essential messages tied to your account or security may still be sent.
          Changed your mind?{" "}
          <a href="mailto:contact@intuitum.sh" className={inlineLink}>
            Get in touch
          </a>
          .
        </p>
      </PageFrame>
    );
  }

  if (state === "error") {
    return (
      <PageFrame>
        <h1 className="t-page">Something went wrong</h1>
        <p className={`${bodyText} mt-8`}>
          We couldn&rsquo;t update your preferences just now. Please email{" "}
          <a href="mailto:contact@intuitum.sh" className={inlineLink}>
            contact@intuitum.sh
          </a>{" "}
          and we&rsquo;ll remove you right away.
        </p>
      </PageFrame>
    );
  }

  // Valid token, not yet confirmed — ask before acting.
  return (
    <PageFrame>
      <h1 className="t-page">Unsubscribe</h1>
      <p className={`${bodyText} mt-8`}>
        Stop sending marketing email to <span className={monoAddr}>{who}</span>?
        You can resubscribe anytime by reaching out.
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
    </PageFrame>
  );
}
