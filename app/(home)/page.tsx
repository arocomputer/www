import Link from "next/link";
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
 * links. They enter one after another, as
 * every page does (see page.module.css).
 */
export default function Home() {
  return (
    <>
      <Intro />
      <Page>
        <Logo />
        <div className={styles.lede}>
          <p>We build software for all your creations.</p>
          <p className={styles.sub}>
            Aro makes tools for people who work alongside coding agents.
          </p>
        </div>
        <Plane />
        <Rows title="Software" items={products} />
        <Rows title="Papers" items={paperRows} />
        <footer className={styles.close}>
          <p>
            Read what we believe in the <Link href="/manifesto">manifesto</Link>
            , and what we do with your data in our{" "}
            <Link href="/privacy">privacy policy</Link>. The code is on{" "}
            <a href={GITHUB_URL}>GitHub</a>, and you can reach us by{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>email</a>.
          </p>
        </footer>
      </Page>
    </>
  );
}
