import Image from "next/image";

type LogoProps = {
  className?: string;
  title?: string | null;
};

/** The native continuous-corner squircle, loaded from its canonical SVG. */
export function Logo({ className, title = "Intuitum" }: LogoProps) {
  return (
    <Image
      src="/logo.svg"
      width={700}
      height={700}
      alt={title ?? ""}
      className={className}
      unoptimized
    />
  );
}
