"use client";

import {
  useState,
  useRef,
  useCallback,
  type ChangeEvent,
  type KeyboardEvent,
  type ClipboardEvent,
} from "react";

interface UseOtpOptions {
  length?: number;
}

interface UseOtpReturn {
  otp: string[];
  inputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
  handleChange: (index: number, e: ChangeEvent<HTMLInputElement>) => void;
  handleKeyDown: (index: number, e: KeyboardEvent<HTMLInputElement>) => void;
  handlePaste: (e: ClipboardEvent<HTMLInputElement>) => void;
  getValue: () => string;
  isComplete: () => boolean;
  reset: () => void;
}

export function useOtp({ length = 6 }: UseOtpOptions = {}): UseOtpReturn {
  const [otp, setOtp] = useState<string[]>(Array(length).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>(Array(length).fill(null));

  const handleChange = useCallback(
    (index: number, e: ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      if (!/^\d*$/.test(raw)) return;
      const char = raw.slice(-1);
      setOtp((prev) => {
        const next = [...prev];
        next[index] = char;
        return next;
      });
      if (char && index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [length]
  );

  const handleKeyDown = useCallback(
    (index: number, e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace") {
        setOtp((prev) => {
          const next = [...prev];
          if (next[index] === "" && index > 0) {
            inputRefs.current[index - 1]?.focus();
            next[index - 1] = "";
          } else {
            next[index] = "";
          }
          return next;
        });
      } else if (e.key === "ArrowLeft" && index > 0) {
        inputRefs.current[index - 1]?.focus();
      } else if (e.key === "ArrowRight" && index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [length]
  );

  const handlePaste = useCallback(
    (e: ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const pasted = e.clipboardData
        .getData("text")
        .replace(/\D/g, "")
        .slice(0, length);
      setOtp((prev) => {
        const next = [...prev];
        pasted.split("").forEach((char, i) => {
          next[i] = char;
        });
        return next;
      });
      const focusIndex = Math.min(pasted.length, length - 1);
      inputRefs.current[focusIndex]?.focus();
    },
    [length]
  );

  const getValue = useCallback(() => otp.join(""), [otp]);

  const isComplete = useCallback(
    () => otp.length === length && otp.every((d) => d !== ""),
    [otp, length]
  );

  const reset = useCallback(() => {
    setOtp(Array(length).fill(""));
    inputRefs.current[0]?.focus();
  }, [length]);

  return {
    otp,
    inputRefs,
    handleChange,
    handleKeyDown,
    handlePaste,
    getValue,
    isComplete,
    reset,
  };
}
