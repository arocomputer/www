import { sendMarketingEmail, type SendResult } from "./marketing";

// Running a campaign over the whole list.
//
// sendMarketingEmail() takes ONE recipient, which means the obvious way to use
// it — fetch every contact and loop — has two ways to go badly wrong, and both
// are silent:
//
//   1. Emailing someone who unsubscribed. That is a CAN-SPAM violation and it
//      is precisely what the custom unsubscribe flow exists to prevent, so the
//      filter lives here rather than in the caller's loop where it can be
//      forgotten. Resend's `unsubscribed` flag is the source of truth; the
//      /unsubscribe page sets it.
//   2. Tripping Resend's API rate limit partway through, leaving a campaign
//      half-sent with no clean way to resume. Hence the pacing below.
//
// The contacts key is used for reading the list, matching unsubscribe.ts: the
// send-only key on the public contact endpoint has no business enumerating it.

const LIST_API_KEY =
  process.env.RESEND_CONTACTS_API_KEY || process.env.RESEND_API_KEY;

// Resend's documented default is 2 requests/second. Stay under it rather than
// discovering the limit mid-campaign — a 429 partway through a list is the
// worst possible time to find out.
const SEND_INTERVAL_MS = 600;

export type Contact = { email: string; firstName?: string; lastName?: string };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Every contact who has NOT unsubscribed.
 *
 * Resend returns snake_case in responses while accepting camelCase in requests,
 * so both spellings are read defensively — a silent undefined here would mean
 * mailing someone who opted out.
 */
export async function listSubscribedContacts(): Promise<Contact[]> {
  if (!LIST_API_KEY) throw new Error("RESEND_CONTACTS_API_KEY / RESEND_API_KEY is not set");

  const res = await fetch("https://api.resend.com/contacts", {
    headers: { Authorization: `Bearer ${LIST_API_KEY}` },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Resend contacts list failed: ${res.status} ${await res.text().catch(() => "")}`);
  }

  const body = (await res.json()) as {
    data?: {
      email?: string;
      first_name?: string;
      firstName?: string;
      last_name?: string;
      lastName?: string;
      unsubscribed?: boolean;
    }[];
  };

  return (body.data ?? [])
    // Treat anything not explicitly false as unsubscribed. If the field is ever
    // missing or renamed, the safe failure is sending to nobody, not everybody.
    .filter((c) => c.unsubscribed === false && typeof c.email === "string")
    .map((c) => ({
      email: c.email as string,
      firstName: c.first_name ?? c.firstName,
      lastName: c.last_name ?? c.lastName,
    }));
}

export type CampaignReport = {
  attempted: number;
  sent: number;
  failed: { email: string; reason: string }[];
  /** Set when dryRun was used — nothing was sent. */
  dryRun?: true;
  recipients?: string[];
};

/**
 * Send one campaign to every subscribed contact.
 *
 * `dryRun` resolves the recipient list and validates the template without
 * sending anything — worth doing every time, because a campaign is the one kind
 * of send you cannot take back.
 */
export async function sendCampaign(input: {
  subject: string;
  html?: string;
  text?: string;
  dryRun?: boolean;
}): Promise<CampaignReport> {
  const contacts = await listSubscribedContacts();

  if (input.dryRun) {
    // Validate the template against a throwaway address so a missing
    // unsubscribe link or postal address surfaces before the real run.
    const probe: SendResult = await sendMarketingEmail({
      to: "dry-run@example.invalid",
      subject: input.subject,
      html: input.html,
      text: input.text,
    }).catch(() => ({ ok: false, reason: "failed" as const }));

    const templateProblem =
      !probe.ok && probe.reason !== "failed" ? probe.reason : null;

    return {
      attempted: contacts.length,
      sent: 0,
      failed: templateProblem ? [{ email: "(template)", reason: templateProblem }] : [],
      dryRun: true,
      recipients: contacts.map((c) => c.email),
    };
  }

  const failed: CampaignReport["failed"] = [];
  let sent = 0;

  for (const [i, contact] of contacts.entries()) {
    const result = await sendMarketingEmail({
      to: contact.email,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });
    if (result.ok) sent++;
    else failed.push({ email: contact.email, reason: result.reason });

    // Pace, but don't wait after the final send.
    if (i < contacts.length - 1) await sleep(SEND_INTERVAL_MS);
  }

  return { attempted: contacts.length, sent, failed };
}
