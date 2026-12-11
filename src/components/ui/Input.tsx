"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full rounded-xl border bg-card px-4 py-2.5 text-sm text-ink",
          "placeholder:text-muted",
          "transition-colors duration-200",
          "focus:outline-none focus:ring-2 focus:ring-offset-0",
          "disabled:cursor-not-allowed disabled:bg-card-2 disabled:text-muted",
          hasError
            ? "border-attention focus:border-attention focus:ring-attention/20"
            : "border-hair-strong focus:border-brand focus:ring-brand/20",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
