import type { ReactNode } from "react";
import Reveal from "./Reveal";

interface WrapProps {
  className?: string;
  children: ReactNode;
}
export const Wrap = ({ className = "", children }: WrapProps) => (
  <div className={`max-w-[var(--page-max)] mx-auto px-[var(--gutter)] ${className}`}>{children}</div>
);

interface SectionProps {
  id?: string;
  tint?: boolean;
  line?: boolean;
  className?: string;
  children: ReactNode;
}
export const Section = ({ id, tint, line, className = "", children }: SectionProps) => (
  <section
    id={id}
    className={`py-[var(--section-y)] ${tint ? "bg-card-2" : ""} ${line ? "border-t border-hair-strong" : ""} ${className}`}
  >
    {children}
  </section>
);

interface LabelProps {
  children: ReactNode;
  className?: string;
}
export const Label = ({ children, className = "" }: LabelProps) => (
  <span className={`block t-eyebrow ${className}`}>{children}</span>
);

interface SectionHeadProps {
  eyebrow: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  align?: "left" | "center";
}
export const SectionHead = ({ eyebrow, title, children, action, align = "left" }: SectionHeadProps) => {
  const center = align === "center";
  return (
    <Reveal variant="fade" className="mb-[var(--head-gap)]">
      <div className={`flex gap-6 max-[600px]:flex-col max-[600px]:gap-5 ${center ? "flex-col items-center text-center" : "items-end justify-between max-[600px]:items-start"}`}>
        <div className={`max-w-[820px] ${center ? "mx-auto" : ""}`}>
          <Label>{eyebrow}</Label>
          <Reveal as="h2" variant="words" className="t-h2 mt-4">{title}</Reveal>
          {children && <p className={`mt-6 max-w-[610px] t-lead ${center ? "mx-auto" : ""}`}>{children}</p>}
        </div>
        {action}
      </div>
    </Reveal>
  );
};

export const Dot = ({ className = "" }: { className?: string }) => (
  <span className={`inline-block w-[5px] h-[5px] rounded-full bg-brand ${className}`} />
);

/* App Store + Google Play badges: white pills that read on any dark or tinted
   surface. `small` is the compact cut used in footers and closing bands. */
export function AppBadges({ small = false, className = "" }: { small?: boolean; className?: string }) {
  const pad = small ? "gap-2.5 rounded-[11px] px-3.5 py-2" : "gap-3 rounded-[14px] px-5 py-2.5";
  const icon = small ? "h-5 w-5" : "h-6 w-6";
  const store = small ? "font-14" : "font-16";
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <a href="/account" className={`flex items-center bg-white transition-transform hover:-translate-y-0.5 ${pad}`}>
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${icon} text-[#0a1712]`} aria-hidden>
          <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.08ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25Z" />
        </svg>
        <span className="leading-tight">
          <span className="block text-[11px] font-semibold text-[#45504A]">Download on the</span>
          <span className={`block font-semibold text-[#0a1712] ${store}`}>App Store</span>
        </span>
      </a>
      <a href="/account" className={`flex items-center bg-white transition-transform hover:-translate-y-0.5 ${pad}`}>
        <svg viewBox="0 0 24 24" className={icon} aria-hidden>
          <path fill="#00C1FF" d="M3.6 2.6v18.8l9.8-9.4-9.8-9.4Z" />
          <path fill="#00E36D" d="M3.6 2.6c.3-.25.75-.32 1.2-.07l11.9 6.55-3.3 3.02-9.8-9.5Z" />
          <path fill="#FFCE00" d="m13.4 12.1 3.3-3.02 3.8 2.1c1.05.58 1.05 1.66 0 2.24l-3.8 2.1-3.3-3.42Z" />
          <path fill="#F53D4F" d="M3.6 21.4c.3.25.75.32 1.2.07l11.9-6.05-3.3-3.32-9.8 9.3Z" />
        </svg>
        <span className="leading-tight">
          <span className="block text-[11px] font-semibold uppercase tracking-[.04em] text-[#45504A]">Get it on</span>
          <span className={`block font-semibold text-[#0a1712] ${store}`}>Google Play</span>
        </span>
      </a>
    </div>
  );
}
