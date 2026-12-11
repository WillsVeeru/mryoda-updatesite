import Link from "next/link";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";

interface LogoProps {
  className?: string;
  variant?: "default" | "light";
  size?: "sm" | "md" | "lg";
}

const sizeStyles = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-3xl",
} as const;

export function Logo({
  className,
  variant = "default",
  size = "md",
}: LogoProps) {
  return (
    <Link
      href={ROUTES.HOME}
      className={cn(
        "inline-flex items-center gap-2.5 font-bold",
        sizeStyles[size],
        className
      )}
    >
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-xl",
          variant === "light" ? "bg-white/20" : "bg-brand/10"
        )}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className={cn(
            "h-5 w-5",
            variant === "light" ? "text-white" : "text-brand"
          )}
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M11.484 2.17a.75.75 0 0 1 1.032 0 11.209 11.209 0 0 0 7.877 3.08.75.75 0 0 1 .722.515 12.74 12.74 0 0 1 .635 3.985c0 5.942-4.064 10.933-9.563 12.348a.749.749 0 0 1-.374 0C6.314 20.683 2.25 15.692 2.25 9.75c0-1.39.201-2.733.57-4.003a.75.75 0 0 1 .719-.509 11.215 11.215 0 0 0 7.945-3.068Zm4.244 3.905a.75.75 0 0 0-1.185-.921l-3.236 4.158L9.42 8.397a.75.75 0 0 0-1.06 1.06l2.35 2.35a.75.75 0 0 0 1.12-.08l3.9-5.032Z"
            clipRule="evenodd"
          />
        </svg>
      </span>
      <span className={variant === "light" ? "text-white" : "text-ink"}>
        AI
        <span
          className={variant === "light" ? "text-white/70" : "text-brand"}
        >
          Health
        </span>
      </span>
    </Link>
  );
}
