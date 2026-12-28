import { notFound } from "next/navigation";
import { address, place } from "../address";
import { base } from "../base";
import { commit, tree } from "../github";
import { Frame } from "../components/frame";
import { Go } from "../components/go";
import { History } from "../components/history";
import { Named } from "../components/icons";
import { Logos } from "../components/logos";
import { Tree } from "../components/tree";
import styles from "../blob.module.css";

/**
 * A repository at a branch, tag or commit: its file list down the left,
 * around whichever of its pages is open ([[...path]]/page.tsx), except on
 * its front page, which goes without. Being a
 * layout, it stays put while you move between that repository's pages, so
 * the folders you've opened stay open and a folder opening isn't cut short
 * by the page that follows.
 */
export default async function Repository({
  params,
  children,
}: {
  params: Promise<{ repo: string }>;
  children: React.ReactNode;
}) {
  const at = place([(await params).repo]);
  if (!at) notFound();
  const sha = await commit(at.repo, at.ref);
  if (!sha) notFound();
  const entries = await tree(at.repo, sha);
  if (!entries) notFound();
  const root = await base();

  return (
    <Frame
      home={address("", at)}
      sidebar={
        <>
          <div className={styles.head}>
            <Go href={address(root, at)} className={styles.repo}>
              <Named repo={at.repo} />
            </Go>
            <History />
          </div>
          <Logos paths={entries.map((e) => e.path)} />
          <Tree
            base={root}
            at={at}
            paths={entries.map((e) =>
              e.type === "tree" && !e.link ? `${e.path}/` : e.path,
            )}
            links={Object.fromEntries(
              entries.flatMap((e) =>
                e.link
                  ? [[e.path, e.type === "tree" ? `${e.link}/` : e.link]]
                  : [],
              ),
            )}
          />
        </>
      }
    >
      {children}
    </Frame>
  );
}
