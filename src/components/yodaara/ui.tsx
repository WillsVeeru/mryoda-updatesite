import Link from "next/link";
import type { ReactNode } from "react";
import Reveal from "./Reveal";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center t-eyebrow">
      {children}
    </span>
  );
}

export function Button({
  href,
  variant = "primary",
  children,
  className = "",
}: {
  href: string;
  variant?: "primary" | "ghost" | "light";
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={`ybtn ybtn-${variant} ${className}`}>
      {children}
     
    </Link>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  children,
  align = "left",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  children?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={`${align === "center" ? "mx-auto max-w-2xl text-center items-center" : "max-w-2xl"} flex flex-col gap-[18px] ${className}`}
    >
      {eyebrow && (
        <Reveal effect="fade">
          <Eyebrow>{eyebrow}</Eyebrow>
        </Reveal>
      )}
      <Reveal effect="up" delay={80}>
        <h2 className="t-h2">
          {title}
        </h2>
      </Reveal>
      {children && (
        <Reveal effect="up" delay={140}>
          <div className="t-lead">{children}</div>
        </Reveal>
      )}
    </div>
  );
}
