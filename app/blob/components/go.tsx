"use client";

import Link, { useLinkStatus } from "next/link";
import { useState } from "react";

/**
 * A link between blob's pages. Next.js doesn't prefetch dynamic pages, so
 * this fetches its page once the pointer, a finger or the keyboard reaches
 * it, and the click usually lands on a page already loaded. One that isn't
 * yet holds a `data-pending` mark inside the link, which blob.module.css
 * shows. Use it as you would `Link`.
 */
export function Go({
  children,
  ...props
}: Omit<React.ComponentProps<typeof Link>, "prefetch">) {
  const [wanted, setWanted] = useState(false);
  const want = () => setWanted(true);
  return (
    <Link
      {...props}
      prefetch={wanted}
      onMouseEnter={want}
      onTouchStart={want}
      onFocus={want}
    >
      {children}
      <Pending />
    </Link>
  );
}

function Pending() {
  const { pending } = useLinkStatus();
  return pending ? <span hidden data-pending /> : null;
}
