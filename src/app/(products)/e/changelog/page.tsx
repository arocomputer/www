import type { Metadata } from "next";
import { SiteFrame } from "../_components/site-frame";
import { groups, publishedReleases } from "@/lib/e/releases";
import firstRelease from "@/lib/e/first-release.json";
import "./changelog.css";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Changelog / AI Agent Harness",
  description: "Published releases and improvements to e.",
  alternates: { canonical: "https://e.intuitum.sh/changelog" },
};

/** Render the limited inline Markdown used by release notes as escaped React text. */
function Inline({ text }: { text: string }) {
  return text
    .split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g)
    .map((part, index) =>
      /^\[.*\]\(https?:/.test(part) ? (
        <a key={index} href={part.slice(part.indexOf("](") + 2, -1)}>
          {part.slice(1, part.indexOf("]("))}
        </a>
      ) : part.startsWith("`") ? (
        <code key={index}>{part.slice(1, -1)}</code>
      ) : part.startsWith("**") ? (
        <strong key={index}>{part.slice(2, -2)}</strong>
      ) : (
        part
      ),
    );
}

/** Share reviewed release notes with GitHub; ISR preserves the last page on fetch failures. */
export default async function ChangelogPage() {
  const releases = await publishedReleases([firstRelease]);
  return (
    <SiteFrame>
      <article className="e-changelog">
        {releases.map((release, index) => {
          const id = `v${release.version.replaceAll(".", "-")}`;
          const url = `https://github.com/intuitums/e/releases/tag/v${release.version}`;
          const Heading = index === 0 ? "h1" : "h2";
          const GroupHeading = index === 0 ? "h2" : "h3";
          return (
            <section key={release.version} aria-labelledby={id}>
              <div className="e-changelog-meta">
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {release.version}
                </a>
                <time dateTime={release.publishedAt}>
                  {new Intl.DateTimeFormat("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  }).format(new Date(release.publishedAt))}
                </time>
              </div>
              <div>
                <Heading id={id} className="e-release-title">
                  <Inline text={release.title} />
                </Heading>
                <p>
                  <Inline text={release.intro} />
                </p>
                {groups
                  .filter((group) => release.groups[group].length)
                  .map((group) => (
                    <div key={group}>
                      <GroupHeading>{group}</GroupHeading>
                      <ul>
                        {release.groups[group].map((item, i) => (
                          <li key={i}>
                            <Inline text={item} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                <p>
                  <a href={url}>Release notes and downloads</a>
                </p>
              </div>
            </section>
          );
        })}
      </article>
    </SiteFrame>
  );
}
