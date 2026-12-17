import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import signature from "@/app/assets/sig.svg";
import { Page } from "@/components/page";
import { Views } from "./views";
import styles from "./manifesto.module.css";

export const metadata: Metadata = {
  title: "Manifesto - A Plane Worth Keeping",
  description: "What Aro believes, told as a short fable.",
};

/**
 * How each stroke sits, in order: how far it starts before the words and runs
 * past them, and how high its top edge rides, all in em. Uneven on purpose.
 */
const HANDS = [
  { lead: 0.32, trail: 0.12, top: 0.22 },
  { lead: 0.1, trail: 0.38, top: 0.34 },
  { lead: 0.26, trail: 0.05, top: 0.12 },
  { lead: 0.06, trail: 0.24, top: 0.28 },
  { lead: 0.2, trail: 0.3, top: 0.18 },
];

/**
 * A pen stroke of highlighter over a phrase, in one of the three colours. Each
 * sits a little differently, reaching past the words and riding high by its
 * own amount, as a hand would leave it, and they sweep in one after another.
 */
function Mark({
  colour,
  order,
  children,
}: {
  colour: "yellow" | "blue" | "orange";
  order: number;
  children: ReactNode;
}) {
  return (
    <mark
      className={styles.mark}
      data-colour={colour}
      style={
        {
          "--order": order,
          "--lead": `${-HANDS[order].lead}em`,
          "--trail": `${-HANDS[order].trail}em`,
          "--top": `${HANDS[order].top}em`,
        } as CSSProperties
      }
    >
      {children}
    </mark>
  );
}

/**
 * What Aro believes, as a fable rather than a list. Over its title, the
 * homepage's finished plane from four sides (views.tsx), so it's clear what
 * that plane is and why it's there. Each highlight marks one belief: a tool
 * worth keeping, showing what happens, room to play, working in the open, and
 * listening. Its last paragraph ends on the line the fable is for, and it's
 * signed by Fischer Hunt: his name, then his signature (app/assets/sig.svg)
 * centred below on a small grid, in ink so it follows light and dark.
 */
export default function Manifesto() {
  return (
    <Page back>
      <article className={styles.fable}>
        <header className={styles.head}>
          <Views />
          <h1 className={styles.title}>A Plane Worth Keeping</h1>
        </header>
        <p>
          A woodworker{" "}
          <Mark colour="yellow" order={0}>
            kept the same plane for forty years
          </Mark>
          . It wasn’t the sharpest in the shop, but she knew every sound it
          made, and when it caught on a knot{" "}
          <Mark colour="blue" order={1}>
            she could see why
          </Mark>
          .
        </p>
        <p>
          Her apprentices borrowed it, ruined boards, and started over, and{" "}
          <Mark colour="orange" order={2}>
            the plane never minded
          </Mark>
          . When it needed a new blade she took it apart on the bench herself,
          because{" "}
          <Mark colour="blue" order={3}>
            nothing about it was hidden
          </Mark>
          .
        </p>
        <p>
          Once, a newer apprentice asked why she didn’t buy a better one. She
          said{" "}
          <Mark colour="yellow" order={4}>
            the maker still answered her letters
          </Mark>
          , and every plane since had a little of what she’d written in it.{" "}
          <span className={`underline ${styles.closing}`}>
            We want to make tools like that&nbsp;plane.
          </span>
        </p>
        <footer className={styles.signed}>
          <p>— Fischer Hunt</p>
          <span
            className={styles.signature}
            style={{ "--sig": `url(${signature.src})` } as CSSProperties}
            role="img"
            aria-label="Fischer Hunt’s signature"
          />
        </footer>
      </article>
    </Page>
  );
}
