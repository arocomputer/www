"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { arrived } from "@/utils/visits";

/** Record completed page visits, including browser back and forward, once in the root layout. */
export function VisitTracker() {
  const pathname = usePathname();
  useEffect(() => arrived(pathname), [pathname]);
  return null;
}
