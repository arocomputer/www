"use server";

import { redirect } from "next/navigation";
import {
  signUnsubReceipt,
  unsubscribeEmail,
  verifyUnsubToken,
} from "@/api/email/unsubscribe";

/**
 * The confirmation form's POST: unsubscribe the token's address, then redirect
 * back with the outcome and, on success, a signed receipt so the "done" page
 * can't be forged by URL. A missing or bad token shows the invalid page.
 */
export async function unsubscribe(form: FormData) {
  const token = String(form.get("token") ?? "");
  const email = verifyUnsubToken(token);
  if (!email) redirect("/unsubscribe?state=invalid");
  const result = await unsubscribeEmail(email);
  const query = `token=${encodeURIComponent(token)}`;
  redirect(
    result.ok
      ? `/unsubscribe?${query}&state=done&receipt=${encodeURIComponent(signUnsubReceipt(token))}`
      : `/unsubscribe?${query}&state=error`,
  );
}
