import type { ReactNode } from "react";
import { SiteFrame } from "../_components/site-frame";
import "./legal.css";

/** Legal uses the product frame, without documentation navigation or search. */
export default function LegalLayout({ children }: { children: ReactNode }) {
  return <SiteFrame>{children}</SiteFrame>;
}
