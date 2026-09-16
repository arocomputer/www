import type { Viewport } from "next";
import { ReadingFrame } from "../_components/reading-frame";

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

/** Shared reading layout for the writings index and published essays. */
export default function WritingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ReadingFrame>{children}</ReadingFrame>;
}
