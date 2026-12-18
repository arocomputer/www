"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BackLink } from "@/components/back";
import styles from "../font.module.css";

const SAMPLE = "Aro";

/**
 * The whole of /font: a bar with the way back, the count of combinations
 * and the download; the stage, where whatever you type is set in the
 * specimen font as large as fits; and the weight slider beneath.
 * `className` and `family` come from the page's next/font so the stage and
 * its measuring agree on the face; `characters` is how many characters the
 * specimen maps (scripts/font.py).
 *
 * Short text grows to fill the stage; longer text wraps and scrolls rather
 * than shrinking past legibility. The first keystroke typed after the sample
 * replaces it, and undo brings it back.
 */
export function Specimen({
  className,
  family,
  characters,
}: {
  className: string;
  family: string;
  characters: number;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const untouched = useRef(true);
  const [weight, setWeight] = useState(700);
  const [ready, setReady] = useState(false);

  const fit = useCallback(() => {
    const box = stage.current;
    const text = field.current;
    if (!box || !text || !ready) return;
    const lines = (text.value || SAMPLE).split("\n");
    const measure = document.createElement("canvas").getContext("2d")!;
    measure.font = `${weight} 1000px ${family}`;
    const widest = Math.max(
      ...lines.map((line) => measure.measureText(line || " ").width),
    );
    const size = Math.max(
      48,
      Math.min(
        640,
        ((box.clientWidth - 16) / widest) * 1000,
        (box.clientHeight - 24) / (lines.length * 0.8),
      ),
    );
    text.style.fontSize = `${size}px`;
    const padding = parseFloat(getComputedStyle(box).paddingBottom);
    const available = Math.max(48, box.clientHeight - padding);
    const scroll = text.scrollTop;
    text.style.height = "auto";
    text.style.height = `${Math.min(available, text.scrollHeight)}px`;
    text.scrollTop = scroll;
  }, [family, ready, weight]);

  useEffect(() => {
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      setReady(true);
    };
    const deadline = setTimeout(show, 3000);
    document.fonts.load(`700 1000px ${family}`, SAMPLE).then(show, show);
    return () => clearTimeout(deadline);
  }, [family]);

  useEffect(() => {
    fit();
    const box = stage.current;
    if (!box) return;
    const watch = new ResizeObserver(fit);
    watch.observe(box);
    return () => watch.disconnect();
  }, [fit]);

  /** Select the untouched sample so the first thing typed replaces it. */
  const replaceSample = () => {
    const text = field.current;
    if (
      text &&
      untouched.current &&
      text.value === SAMPLE &&
      text.selectionStart === SAMPLE.length &&
      text.selectionEnd === SAMPLE.length
    )
      text.select();
  };

  const exponent = characters.toLocaleString("en-US");

  return (
    <main className={styles.screen} data-bare>
      <header className={styles.bar}>
        <BackLink />
        <h1 className={styles.caption}>
          A typeface with{" "}
          <span role="math" aria-label={`3 to the power of ${exponent}`}>
            3<sup>{exponent}</sup>
          </span>{" "}
          possible combinations
        </h1>
        <a className={styles.download} href="/aro.ttf" download="Aro Font.ttf">
          Download font
        </a>
      </header>
      <div
        ref={stage}
        className={styles.stage}
        onClick={(event) => {
          if (event.target !== stage.current) return;
          const text = field.current!;
          text.focus({ preventScroll: true });
          text.setSelectionRange(text.value.length, text.value.length);
        }}
      >
        <textarea
          ref={field}
          className={`${styles.field} ${className}`}
          style={{
            fontWeight: weight,
            visibility: ready ? undefined : "hidden",
          }}
          aria-label="Type in Aro Font"
          defaultValue={SAMPLE}
          rows={1}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          onBeforeInput={(event) => {
            const input = event.nativeEvent as InputEvent;
            if (input.inputType?.startsWith("insert")) replaceSample();
          }}
          onCompositionStart={replaceSample}
          onInput={() => {
            untouched.current = false;
            fit();
          }}
        />
      </div>
      <div className={styles.weight}>
        <label htmlFor="font-weight">Weight</label>
        <input
          id="font-weight"
          type="range"
          min={400}
          max={700}
          step={1}
          value={weight}
          style={
            {
              "--progress": `${((weight - 400) / 300) * 100}%`,
            } as React.CSSProperties
          }
          onChange={(event) => setWeight(Number(event.target.value))}
        />
        <output htmlFor="font-weight">{weight}</output>
      </div>
    </main>
  );
}
