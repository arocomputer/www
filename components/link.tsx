import Link from "next/link";
import { isExternal, SITE_URL } from "@/utils/site";

/** Keep visits within Aro in the same tab, including absolute links from the sync. */
export function WebLink({
  href,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"a"> & { href: string }) {
  if (isExternal(href))
    return (
      <a {...props} href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  if (href.startsWith("mailto:"))
    return (
      <a {...props} href={href}>
        {children}
      </a>
    );
  const url = new URL(href, SITE_URL);
  return (
    <Link {...props} href={url.pathname + url.search + url.hash}>
      {children}
    </Link>
  );
}
