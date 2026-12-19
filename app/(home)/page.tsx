import { WebLink } from "@/components/link";
import Link from "next/link";
import { Envelope } from "@/app/assets/icons/envelope";
import { GitHub } from "@/app/assets/icons/github";
import { Quill } from "@/app/assets/icons/quill";
import { Shield } from "@/app/assets/icons/shield";
import { Logo } from "@/components/logo";
import { Page } from "@/components/page";
import { Rows } from "@/components/rows";
import { CONTACT_EMAIL, GITHUB_URL } from "@/utils/site";
import { paperRows } from "@/utils/papers";
import { products } from "./products";
import { Intro } from "./components/intro";
import { Plane } from "./components/plane";
import styles from "./home.module.css";

/**
 * The homepage: on a first visit, the intro (components/intro.tsx); then the
 * block, one sentence, a small wooden plane being built on
 * a workbench, the products, the papers, and a closing line of
 * links. On the first page of a visit they enter one after another (see
 * components/entrance.module.css).
 */
export default function Home() {
  return (
    <>
      <Intro />
      <Page>
        <Logo />
        <div className={styles.lede}>
          <h1>We build software for all your creations.</h1>
          <p className={styles.sub}>
            Aro makes tools for people who work alongside coding agents.
          </p>
        </div>
        <Plane />
        <Rows title="Software" items={products} />
        <Rows title="Papers" items={paperRows} />
        <footer className={styles.close}>
          <p>
            Read what we believe in the{" "}
            <Link href="/manifesto">
              <Quill />
              manifesto
            </Link>
            , and what we do with your data in our{" "}
            <Link href="/privacy">
              <Shield />
              privacy policy
            </Link>
            . The code is on{" "}
            <WebLink href={GITHUB_URL}>
              <GitHub />
              GitHub
            </WebLink>
            , and you can{" "}
            <span className={styles.contact}>
              reach us by{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>
                <Envelope />
                email
              </a>
              .
            </span>
          </p>
        </footer>
      </Page>
    </>
  );
}
