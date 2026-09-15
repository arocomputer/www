import Image from "next/image";

type LockupProps = {
  className?: string;
  title?: string | null;
};

/** The squircle and lowercase wordmark, preserving the 189-unit visual gap. */
export function Lockup({ className, title = "Intuitum" }: LockupProps) {
  return (
    <Image
      src="/lockup.svg"
      width={4523}
      height={709}
      alt={title ?? ""}
      className={className}
      unoptimized
    />
  );
}
