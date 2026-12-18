import "server-only";
import { headers } from "next/headers";
import { BLOB_ROOT } from "@/api/blob";

/**
 * Where blob's addresses start for this request: "" on the blob host, where
 * they start at the repository, and "/blob" where the pages are reached
 * inside the website (`npm run dev`). Pass it to `address` (address.ts).
 */
export async function base() {
  const host = (await headers()).get("host") ?? "";
  return host.startsWith("blob.") ? "" : BLOB_ROOT;
}
