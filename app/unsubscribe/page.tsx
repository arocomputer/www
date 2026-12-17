import type { Metadata } from "next";
import { Page } from "@/components/page";
import { CONTACT_EMAIL } from "@/utils/site";
import {
  maskEmail,
  verifyUnsubReceipt,
  verifyUnsubToken,
} from "@/api/email/unsubscribe";
import { unsubscribe } from "./actions";
import styles from "./unsubscribe.module.css";

export const metadata: Metadata = {
  title: "Unsubscribe",
  description: "Manage your email preferences for Aro.",
  robots: { index: false, follow: false },
};

/**
 * Where unsubscribe links land (api.aro.computer/unsubscribe redirects here).
 * Opening the page changes nothing: email scanners and link prefetchers open
 * links, so only the form's POST (`actions.ts`) unsubscribes. The page renders
 * the state from the query: confirm, done (with a valid receipt), error, or an
 * invalid link.
 */
export default async function Unsubscribe({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { token, state, receipt } = await searchParams;
  const email = verifyUnsubToken(token);
  const who = email ? maskEmail(email) : "your address";
  const contact = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  const form = (label: string) => (
    <form action={unsubscribe} className={styles.form}>
      <input type="hidden" name="token" value={token} />
      <button type="submit" className={styles.button}>
        {label}
      </button>
    </form>
  );

  if (!email)
    return (
      <Page title="This link isn’t valid">
        <p className={styles.text}>
          This unsubscribe link is missing or no longer valid. Please use the
          link in a recent email, or email {contact} and we’ll take care of it.
        </p>
      </Page>
    );
  if (state === "done" && verifyUnsubReceipt(token, receipt))
    return (
      <Page title="You’re unsubscribed">
        <p className={styles.text}>
          <span className={styles.address}>{who}</span> won’t receive further
          marketing email from Aro. Changes can take up to 48 hours to take full
          effect.
        </p>
        <p className={styles.note}>
          Essential messages tied to your account or security may still be sent.
          Changed your mind?{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>Get in touch</a>.
        </p>
      </Page>
    );
  if (state === "error")
    return (
      <Page title="Something went wrong">
        <p className={styles.text}>
          We couldn’t update your preferences just now. Try again below, or
          email {contact} and we’ll remove you right away.
        </p>
        {form("Try unsubscribe again")}
      </Page>
    );
  return (
    <Page title="Unsubscribe">
      <p className={styles.text}>
        Stop sending marketing email to{" "}
        <span className={styles.address}>{who}</span>? You can resubscribe
        anytime by reaching out.
      </p>
      {form("Confirm unsubscribe")}
      <p className={styles.note}>
        Not you, or didn’t mean to open this? You can safely close this page —
        nothing changes until you confirm.
      </p>
    </Page>
  );
}
