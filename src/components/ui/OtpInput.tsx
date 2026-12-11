"use client";

import {
  type ChangeEvent,
  type KeyboardEvent,
  type ClipboardEvent,
} from "react";
import { cn } from "@/lib/utils";

interface OtpInputProps {
  length?: number;
  value: string[];
  inputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
  onChange: (index: number, e: ChangeEvent<HTMLInputElement>) => void;
  onKeyDown: (index: number, e: KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (e: ClipboardEvent<HTMLInputElement>) => void;
  hasError?: boolean;
  disabled?: boolean;
}

export function OtpInput({
  length = 6,
  value,
  inputRefs,
  onChange,
  onKeyDown,
  onPaste,
  hasError = false,
  disabled = false,
}: OtpInputProps) {
  return (
    <div
      className="flex justify-center gap-3"
      role="group"
      aria-label="One-time password input"
    >
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            inputRefs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          value={value[i] ?? ""}
          onChange={(e) => onChange(i, e)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onPaste={onPaste}
          disabled={disabled}
          aria-label={`Digit ${i + 1} of ${length}`}
          className={cn(
            "h-14 w-12 rounded-xl border-2 text-center text-xl font-bold",
            "transition-all duration-200",
            "focus:outline-none focus:ring-2 focus:ring-offset-0",
            "disabled:cursor-not-allowed disabled:bg-card-2 disabled:opacity-50",
            hasError
              ? "border-attention text-attention focus:border-attention focus:ring-attention/20"
              : value[i]
                ? "border-brand text-brand bg-brand/5 focus:border-brand focus:ring-brand/20"
                : "border-hair-strong text-ink focus:border-brand focus:ring-brand/20"
          )}
        />
      ))}
    </div>
  );
}
