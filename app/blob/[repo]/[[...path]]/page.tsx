import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  address,
  DEFAULT_REF,
  named,
  PICTURES,
  place,
  type Place,
} from "../../address";
import { base } from "../../base";
import {
  commit,
  description,
  follow,
  raw,
  read,
  tree,
  type Entry,
} from "../../github";
import { highlight, highlightBlock } from "../../highlight";
import { kind } from "../../languages";
import { markdown, type Part } from "../../markdown";
import { Example } from "@/components/example";
import { Actions } from "../../components/actions";
import { Files } from "../../components/frame";
import { Go } from "../../components/go";
import { File, FileMark, Folder, Named, Symlink } from "../../components/icons";
import { Jump } from "../../components/jump";
import { Lines } from "../../components/lines";
import styles from "../../blob.module.css";

/**
 * Every blob page inside a repository (api/blob.ts has the addresses), the
 * part beside the file list (layout.tsx): a repository's front page, which
 * goes without the file list, or one of its folders, with the README under
 * it; or one file: code
 * coloured with numbered lines, a picture, or Markdown read as a page (with
 * ?view=code for its source). Everything is read from GitHub at the commit
 * the address names (github.ts) and rendered here, on the server.
 */

type Props = {
  params: Promise<{ repo: string; path?: string[] }>;
  searchParams: Promise<{ view?: string }>;
};

function size(bytes = 0) {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(1)} KB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { repo, path = [] } = await params;
  const at = place([repo, ...path]);
  if (!at) return {};
  if (at.path) return { title: `${named(at.repo)} / ${at.path}` };
  const about = await description(at.repo);
  return {
    title: about ? `${named(at.repo)} / ${about}` : named(at.repo),
    description: about ?? undefined,
  };
}

export default async function Blob({ params, searchParams }: Props) {
  const { repo, path = [] } = await params;
  const root = await base();
  const at = place([repo, ...path]);
  if (!at) notFound();

  const sha = await commit(at.repo, at.ref);
  if (!sha) notFound();
  const entries = await tree(at.repo, sha);
  if (!entries) notFound();
  const real = follow(entries, at.path);
  if (real === null) notFound();
  if (real !== at.path) redirect(address(root, { ...at, path: real }));
  const entry: Entry | undefined = at.path
    ? entries.find((e) => e.path === at.path)
    : { path: "", type: "tree" };
  if (!entry) notFound();
  const folder = entry.type === "tree";
  const files = entries
    .filter((e) => e.type === "blob" && !e.link)
    .map((e) => e.path);

  return (
    <>
      <header className={styles.header}>
        <Files />
        <Crumbs base={root} at={at} sha={sha} />
        <Jump base={root} at={at} files={files} />
        <Actions
          base={root}
          at={at}
          sha={sha}
          folder={folder}
          bytes={folder ? undefined : raw(at.repo, sha, at.path)}
        />
      </header>
      <div className={styles.body}>
        <div className={styles.page}>
          {folder ? (
            <Listing base={root} at={at} sha={sha} entries={entries} />
          ) : (
            <Viewer
              base={root}
              at={at}
              sha={sha}
              entry={entry}
              code={(await searchParams).view === "code"}
            />
          )}
        </div>
      </div>
    </>
  );
}

/** The repository, the folders down to the page, and the commit, with any branch or tag the address names. */
function Crumbs({ base, at, sha }: { base: string; at: Place; sha: string }) {
  const parts = at.path ? at.path.split("/") : [];
  return (
    <nav className={styles.crumbs} aria-label="Path">
      <Go href={address(base, { ...at, path: "" })} className={styles.top}>
        {at.path ? at.repo : <Named repo={at.repo} />}
      </Go>
      {parts.map((part, n) => (
        <span key={n} className={styles.crumb}>
          <span aria-hidden>/</span>
          {n === parts.length - 1 ? (
            <span aria-current="page">{part}</span>
          ) : (
            <Go
              href={address(base, {
                ...at,
                path: parts.slice(0, n + 1).join("/"),
              })}
            >
              {part}
            </Go>
          )}
        </span>
      ))}
      <span
        className={styles.ref}
        title={
          at.ref === DEFAULT_REF
            ? `The default branch is at commit ${sha}`
            : `${at.ref} is at commit ${sha}`
        }
      >
        {at.ref !== sha && at.ref !== DEFAULT_REF && at.ref}
        <code>{sha.slice(0, 7)}</code>
      </span>
    </nav>
  );
}

/** A folder: what's in it, folders first, symlinks naming where they lead, and its README read below. */
async function Listing({
  base,
  at,
  sha,
  entries,
}: {
  base: string;
  at: Place;
  sha: string;
  entries: Entry[];
}) {
  const prefix = at.path ? `${at.path}/` : "";
  const inside = entries
    .filter(
      (e) =>
        e.path.startsWith(prefix) && !e.path.slice(prefix.length).includes("/"),
    )
    .sort(
      (a, b) =>
        +(b.type === "tree") - +(a.type === "tree") ||
        a.path.localeCompare(b.path),
    );
  const readme = inside.find(
    (e) =>
      e.type === "blob" && /^readme(\.md)?$/i.test(e.path.slice(prefix.length)),
  );
  const text = readme && (await read(at.repo, sha, readme));

  return (
    <>
      <ul className={styles.listing}>
        {at.path && (
          <li>
            <Go
              href={address(base, {
                ...at,
                path: at.path.split("/").slice(0, -1).join("/"),
              })}
            >
              <Folder />
              <span>..</span>
            </Go>
          </li>
        )}
        {inside.map((e) => {
          const name = e.path.slice(prefix.length);
          return (
            <li key={e.path}>
              <Go href={address(base, { ...at, path: e.link ?? e.path })}>
                {e.link ? (
                  <Symlink folder={e.type === "tree"} />
                ) : e.type === "tree" ? (
                  <Folder />
                ) : (
                  <FileMark path={e.path} />
                )}
                <span>{name}</span>
                {e.link ? (
                  <span className={styles.size}>{e.link}</span>
                ) : (
                  e.type === "blob" && (
                    <span className={styles.size}>{size(e.size)}</span>
                  )
                )}
              </Go>
            </li>
          );
        })}
      </ul>
      {readme && text?.kind === "text" && (
        <article className={styles.readme}>
          <h2 className={styles.readmeName}>
            {readme.path.slice(prefix.length)}
          </h2>
          <Markdown
            parts={markdown(text.text, {
              repo: at.repo,
              sha,
              path: readme.path,
              href: (path) => address(base, { ...at, path }),
            })}
          />
        </article>
      )}
    </>
  );
}

/** One file: a picture, Markdown read as a page, or code with numbered lines. */
async function Viewer({
  base,
  at,
  sha,
  entry,
  code,
}: {
  base: string;
  at: Place;
  sha: string;
  entry: Entry;
  code: boolean;
}) {
  const name = at.path.split("/").pop()!;
  const bytes = raw(at.repo, sha, at.path);
  const svg = /\.svg$/i.test(name);
  const prose = /\.md$/i.test(name);

  const views = (svg || prose) && (
    <div className={styles.views} role="group" aria-label="Show as">
      <Go href={address(base, at)} aria-current={!code ? "true" : undefined}>
        {svg ? "Picture" : "Page"}
      </Go>
      <Go
        href={`${address(base, at)}?view=code`}
        aria-current={code ? "true" : undefined}
      >
        Code
      </Go>
    </div>
  );

  // Pictures come straight from GitHub, SVG too: drawn as an image, nothing
  // in it can run.
  if (PICTURES.test(name) && !(svg && code)) {
    return (
      <>
        <Info entry={entry} lines={null} views={views} />
        <div className={styles.stage}>
          <img src={bytes} alt={name} />
        </div>
      </>
    );
  }

  const file = await read(at.repo, sha, entry);
  if (file.kind !== "text") {
    return (
      <div className={styles.empty}>
        <File />
        <p>
          {file.kind === "large"
            ? `${name} is ${size(entry.size)}, too large to show here.`
            : `${name} isn’t text, so it can’t be shown here.`}
        </p>
        <a className={styles.download} href={bytes} download={name}>
          Download {size(entry.size)}
        </a>
      </div>
    );
  }

  if (prose && !code) {
    return (
      <>
        <Info entry={entry} lines={null} views={views} />
        <article className={styles.readme}>
          <Markdown
            parts={markdown(file.text, {
              repo: at.repo,
              sha,
              path: at.path,
              href: (path) => address(base, { ...at, path }),
            })}
          />
        </article>
      </>
    );
  }

  const lines = await highlight(at.path, file.text);
  return (
    <>
      <Info entry={entry} lines={lines.length} views={views} />
      <Lines
        html={lines
          .map((line, n) => {
            const at = n + 1;
            return `<div id="L${at}" class="${styles.line}"><a href="#L${at}">${at}</a><code>${line}\n</code></div>`;
          })
          .join("")}
      />
    </>
  );
}

/** The bar over a file: how long it is, its size and language, and how to show it. */
function Info({
  entry,
  lines,
  views,
}: {
  entry: Entry;
  lines: number | null;
  views?: React.ReactNode;
}) {
  const { name } = kind(entry.path);
  return (
    <div className={styles.info}>
      {lines !== null && <span>{lines.toLocaleString("en")} lines</span>}
      <span>{size(entry.size)}</span>
      {name && (
        <span className={styles.language}>
          <FileMark path={entry.path} />
          {name}
        </span>
      )}
      {views}
    </div>
  );
}

/** Markdown read as a page, its code blocks coloured and copyable as the docs' are. */
async function Markdown({ parts }: { parts: Part[] }) {
  const blocks = await Promise.all(
    parts.map(async (part) =>
      "code" in part && part.lang
        ? (await highlightBlock(part.lang, part.code)).join("\n")
        : undefined,
    ),
  );
  return (
    <div className={styles.markdown} data-all>
      {parts.map((part, n) =>
        "code" in part ? (
          <Example key={n} code={part.code} html={blocks[n]} />
        ) : (
          <div key={n} dangerouslySetInnerHTML={{ __html: part.html }} />
        ),
      )}
    </div>
  );
}
