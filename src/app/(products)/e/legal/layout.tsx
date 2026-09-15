import type { ReactNode } from "react";
import { PageFrame } from "../page-frame";
import "./legal.css";

/** Legal uses the product frame, without documentation navigation or search. */
export default function LegalLayout({ children }: { children: ReactNode }) {
  return <PageFrame>{children}</PageFrame>;
}
