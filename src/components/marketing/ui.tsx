"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

/* ---------- Button ---------- */
/* primary is the brand green since the 2026-09-17 type pass (user: "do not use black buttons anywhere";
   the emerald pill read as near-black); ink stays defined for callers but paints the same green */
const VARIANTS = {
  primary: "bg-brand text-white hover:bg-[#2a9d40] active:translate-y-px",
  ink: "bg-brand text-white hover:bg-[#2a9d40] active:translate-y-px",
  outline: "border border-hair-strong bg-white text-ink hover:border-brand/55 hover:bg-[#ecf7ee]",
  ghost: "text-ink px-1.5 hover:text-accentink",
} as const;

type ButtonVariant = keyof typeof VARIANTS;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  lg?: boolean;
  block?: boolean;
}

export function Button({
  variant = "primary",
  lg = false,
  block = false,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const size = lg ? "px-7 py-[15px] font-16" : "px-6 py-3 font-15";
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-[-.01em] whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(.22,.7,.3,1)] ${VARIANTS[variant]} ${size} ${block ? "w-full" : ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/* Text link with sliding arrow */
interface TLinkProps {
  href?: string;
  children: ReactNode;
  className?: string;
}

export function TLink({ href = "#", children, className = "" }: TLinkProps) {
  return (
    <a href={href} className={`group inline-flex items-center gap-1.5 font-semibold text-accentink font-15 ${className}`}>
      {children}
      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
    </a>
  );
}

/* ---------- Icons ---------- */
interface IconProps {
  className?: string;
}

export function ArrowRight({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
export function ArrowUp({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M12 19V5M6 11l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
export function Chevron({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
      <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
export function Plus({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );
}
export function Search({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3-3" strokeLinecap="round" />
    </svg>
  );
}
/* Material Symbols Rounded "genetics", weight 600 */
export function DnaIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 -960 960 960" fill="currentColor" aria-hidden className={className}>
      <path d="M190.39-80q0-139.43 63.31-226 63.3-86.57 165.6-174Q317-567.43 253.7-654q-63.31-86.57-63.31-226v-20q0-16.96 11.33-28.28 11.32-11.33 28.28-11.33t28.28 11.33q11.33 11.32 11.33 28.28v20q0 6.48.5 12.02.5 5.54.93 11.02h417.92q.43-5.48.93-11.02.5-5.54.5-12.02v-20q0-16.96 11.33-28.28 11.32-11.33 28.28-11.33t28.28 11.33q11.33 11.32 11.33 28.28v20q0 139.43-63.31 226-63.3 86.57-165.6 174Q643-392.57 706.3-306q63.31 86.57 63.31 226v20q0 16.96-11.33 28.28Q746.96-20.39 730-20.39t-28.28-11.33Q690.39-43.04 690.39-60v-20q0-6.48-.5-12.02-.5-5.54-.93-11.02H271.04q-.43 5.48-.93 11.02-.5 5.54-.5 12.02v20q0 16.96-11.33 28.28Q246.96-20.39 230-20.39t-28.28-11.33Q190.39-43.04 190.39-60v-20Zm127.35-623.18h325.09q12.04-18.47 21.28-39.3 9.24-20.82 14.98-43.74H280.91q5.74 23.48 14.98 44.02 9.24 20.55 21.85 39.02ZM480-532q30.43-25.44 58.43-49.65 28-24.22 51.44-50.22H370.13q23.44 26 50.94 50.22Q448.57-557.44 480-532ZM370.13-328.13h219.74q-23.44-26-51.44-50.22-28-24.21-58.43-50.21-30.43 26-58.43 50.21-28 24.22-51.44 50.22Zm-89.22 153.78h398.18q-5.74-22.91-14.98-43.45-9.24-20.55-21.28-39.59H317.74q-12.61 19.04-21.85 39.87-9.24 20.82-14.98 43.17Z" />
    </svg>
  );
}

export function CartIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
      <path d="M6 6h15l-1.5 9h-12L5 3H2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="20" r="1.3" />
      <circle cx="18" cy="20" r="1.3" />
    </svg>
  );
}
export function Bookmark({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
      <path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1z" strokeLinejoin="round" />
    </svg>
  );
}
export function Hamburger({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}
export function Close({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  );
}
export function Home({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <path d="M3 11 12 4l9 7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 9.5V20h14V9.5" strokeLinejoin="round" />
      <path d="M10 20v-5h4v5" strokeLinejoin="round" />
    </svg>
  );
}
export function Pin({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
      <path d="M12 21s7-5.686 7-11a7 7 0 1 0-14 0c0 5.314 7 11 7 11Z" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}
export function Star({ className = "w-[15px] h-[15px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="m12 2 3 6.5 7 .6-5.3 4.6L18.5 21 12 17l-6.5 4 1.8-7.3L2 9.1l7-.6z" />
    </svg>
  );
}
export function Check({ className = "w-[17px] h-[17px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <path d="m5 13 4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
export function InfoCircle({ className = "w-[17px] h-[17px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" strokeLinecap="round" />
    </svg>
  );
}
export function LeafMark({ className = "w-6 h-6" }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className}>
      <path d="M20 37C11 34 2 25 5 12c8 4 14 13 15 25Z" fill="#4db748" />
      <path d="M20 37c9-3 18-12 15-25-8 4-14 13-15 25Z" fill="#15833a" />
      <circle cx="20" cy="6.5" r="3.6" fill="#15833a" />
    </svg>
  );
}
