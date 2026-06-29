type SectionProps = {
  id?: string;
  index: string;
  label: string;
  children: React.ReactNode;
};

/**
 * Editorial section — a zero-padded index sits in the left gutter, content in
 * the column beside it. The label names the section for assistive tech only.
 */
export function Section({ id, index, label, children }: SectionProps) {
  return (
    <section id={id} aria-label={label}>
      <div
        className="grid md:grid-cols-[5rem_minmax(0,1fr)]"
        style={{
          paddingBlock: "var(--section-y)",
          paddingInline: "clamp(20px, 3vw, 40px)",
        }}
      >
        <span className="t-meta mb-5 md:mb-0">{index}</span>
        <div className="md:pl-8 lg:pl-12">{children}</div>
      </div>
    </section>
  );
}
