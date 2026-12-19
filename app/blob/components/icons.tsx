import { Ai } from "@/app/assets/icons/ai";
import { Ask } from "@/app/assets/icons/ask";
import { Diffuse } from "@/app/assets/icons/diffuse";
import { Lockup } from "@/components/lockup";
import { named, PICTURES } from "../address";
import { kind, shade } from "../languages";
import styles from "../blob.module.css";

/**
 * blob's marks for what's in a repository. Its own are drawn on the
 * 16-unit grid and 1.5 stroke of the site's icons (app/assets/icons), so
 * they take the text's colour and sit with them; a file in a known language
 * gets that language's logo instead (`FileMark`).
 */

/** A folder: a tab on the back, the body in front. */
export function Folder() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path d="M1.75 4.25a1.5 1.5 0 0 1 1.5-1.5h2.6l1.5 1.5h5.4a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-9.5a1.5 1.5 0 0 1-1.5-1.5Z" />
    </svg>
  );
}

/** A page of text with its corner folded. */
export function File() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path d="M3.25 2.75a1 1 0 0 1 1-1h4.5l4 4v7.5a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1Z" />
      <path d="M8.75 1.75v4h4" />
    </svg>
  );
}

/**
 * A symlink, as GitHub marks one: a page, or a folder, with an arrow
 * turning into it.
 */
export function Symlink({ folder }: { folder?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      {folder ? (
        <path d="M1.75 4.25a1.5 1.5 0 0 1 1.5-1.5h2.6l1.5 1.5h5.4a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-9.5a1.5 1.5 0 0 1-1.5-1.5Z" />
      ) : (
        <>
          <path d="M3.25 2.75a1 1 0 0 1 1-1h4.5l4 4v7.5a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1Z" />
          <path d="M8.75 1.75v4h4" />
        </>
      )}
      <path
        d={
          folder
            ? "M5.5 11.25v-.75a2 2 0 0 1 2-2h3"
            : "M5.75 12v-.75a2 2 0 0 1 2-2h2.5"
        }
      />
      <path d={folder ? "m9 7 1.5 1.5L9 10" : "m8.75 7.75 1.5 1.5-1.5 1.5"} />
    </svg>
  );
}

/** A picture: a frame with a hill and a sun. */
export function Picture() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="1.5" />
      <path d="m2.5 12 3.75-4 3 3 1.5-1.5 3 3" />
      <circle cx="10.5" cy="5.75" r="1" />
    </svg>
  );
}

/** A repository: a box with a lid, for one with no product mark of its own. */
export function Box() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path d="M2.25 5.25h11.5v7.5a1 1 0 0 1-1 1h-9.5a1 1 0 0 1-1-1Z" />
      <path d="M1.75 2.75h12.5v2.5H1.75Z" />
      <path d="M6.25 8h3.5" />
    </svg>
  );
}

/** A magnifier, for going to a file by name. */
export function Magnifier() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <circle cx="6.75" cy="6.75" r="4.75" />
      <path d="m10.25 10.25 3.75 3.75" />
    </svg>
  );
}

/** Three lines, for opening the file list on a phone. */
export function List() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path d="M2.5 4h11M2.5 8h11M2.5 12h7" />
    </svg>
  );
}

/**
 * A file's mark in a list: its language's or tool's logo in that brand's
 * colour (languages.ts), drawn from `Logos`, or else a picture or a plain
 * page.
 */
export function FileMark({ path }: { path: string }) {
  const { logo } = kind(path);
  if (!logo) return PICTURES.test(path) ? <Picture /> : <File />;
  const colour = shade(logo);
  return (
    <svg
      className={styles.logo}
      viewBox="0 0 24 24"
      aria-hidden
      style={colour ? ({ "--logo": colour } as React.CSSProperties) : undefined}
    >
      <use href={`#logo-${logo.slug}`} />
    </svg>
  );
}

/**
 * Every logo the repository's files use, drawn once for the page to point
 * at (`FileMark`): a file list shows the same few logos over and over, and
 * some are a kilobyte of drawing each. Put it once around the pages.
 */
export function Logos({ paths }: { paths: string[] }) {
  const logos = new Map(
    paths.flatMap((path) => {
      const { logo } = kind(path);
      return logo ? [[logo.slug, logo.path]] : [];
    }),
  );
  return (
    <svg className={styles.logos} aria-hidden>
      {[...logos].map(([slug, path]) => (
        <symbol key={slug} id={`logo-${slug}`} viewBox="0 0 24 24">
          <path d={path} />
        </symbol>
      ))}
    </svg>
  );
}

const PRODUCTS: Record<
  string,
  { icon: (props: { className?: string }) => React.ReactNode; color: string }
> = {
  ask: { icon: Ask, color: "var(--orange)" },
  ai: { icon: Ai, color: "var(--yellow)" },
  diffuse: { icon: Diffuse, color: "var(--blue)" },
};

/** A repository's mark and name, as the homepage lists the products. */
export function Named({ repo }: { repo: string }) {
  const { icon, color } = PRODUCTS[repo] ?? { icon: Box };
  return (
    <Lockup icon={icon} color={color}>
      {named(repo)}
    </Lockup>
  );
}
