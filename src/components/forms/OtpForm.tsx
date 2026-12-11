"use client";

import { useState, useCallback, type ChangeEvent, type ClipboardEvent } from "react";
import { useSearchParams, useRouter } from "next/navigation";

import { useAuth } from "@/context/auth.context";
import { ROUTES } from "@/constants/routes";
import { AUTH_CONSTANTS, OTP_PURPOSE, type OtpPurposeValue } from "@/constants/auth.constants";
import { maskEmail, formatCountdown } from "@/lib/utils";
import { Button, OtpInput } from "@/components/ui";
import { useOtp } from "@/hooks/useOtp";

export function OtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get("email") ?? "";
  const purpose = (searchParams.get("purpose") ??
    OTP_PURPOSE.EMAIL_VERIFICATION) as OtpPurposeValue;

  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const {
    otp,
    inputRefs,
    handleChange,
    handleKeyDown,
    handlePaste,
    getValue,
    isComplete,
    reset,
  } = useOtp({ length: AUTH_CONSTANTS.OTP_LENGTH });

  const submitOtp = useCallback(
    (otpValue: string) => {
      if (otpValue.length !== AUTH_CONSTANTS.OTP_LENGTH) return;
      setIsSubmitting(true);
      if (purpose === OTP_PURPOSE.PASSWORD_RESET) {
        router.push(
          `${ROUTES.AUTH.RESET_PASSWORD}?email=${encodeURIComponent(email)}`
        );
      } else {
        login();
        router.push(ROUTES.DASHBOARD);
      }
      setIsSubmitting(false);
    },
    [email, purpose, router, login]
  );

  const onDigitChange = useCallback(
    (index: number, e: ChangeEvent<HTMLInputElement>) => {
      handleChange(index, e);
      const char = e.target.value.replace(/\D/g, "").slice(-1);
      if (char && index === AUTH_CONSTANTS.OTP_LENGTH - 1) {
        const next = [...otp];
        next[index] = char;
        if (next.every((d) => d !== "")) {
          submitOtp(next.join(""));
        }
      }
    },
    [handleChange, otp, submitOtp]
  );

  const onPaste = useCallback(
    (e: ClipboardEvent<HTMLInputElement>) => {
      handlePaste(e);
      const pasted = e.clipboardData
        .getData("text")
        .replace(/\D/g, "")
        .slice(0, AUTH_CONSTANTS.OTP_LENGTH);
      if (pasted.length === AUTH_CONSTANTS.OTP_LENGTH) {
        submitOtp(pasted);
      }
    },
    [handlePaste, submitOtp]
  );

  const startCooldown = useCallback(() => {
    setResendCooldown(AUTH_CONSTANTS.OTP_RESEND_TIMEOUT_SECONDS);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const handleResend = () => {
    setIsResending(true);
    startCooldown();
    reset();
    setIsResending(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitOtp(getValue());
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6" noValidate>
      <p className="text-center text-sm text-forest-text">
        Code sent to{" "}
        <span className="font-medium text-ink">{maskEmail(email)}</span>
      </p>

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-attention/30 bg-attention-tint px-4 py-3 text-center text-sm text-attention"
        >
          {serverError}
        </div>
      )}

      <OtpInput
        length={AUTH_CONSTANTS.OTP_LENGTH}
        value={otp}
        inputRefs={inputRefs}
        onChange={onDigitChange}
        onKeyDown={handleKeyDown}
        onPaste={onPaste}
        hasError={Boolean(serverError)}
        disabled={isSubmitting}
      />

      <Button
        type="submit"
        isLoading={isSubmitting}
        disabled={!isComplete()}
        fullWidth
        size="lg"
      >
        {isSubmitting ? "Verifying..." : "Verify code"}
      </Button>

      <div className="text-center text-sm text-forest-text">
        Did not receive the code?{" "}
        {resendCooldown > 0 ? (
          <span className="text-muted-2">
            Resend in {formatCountdown(resendCooldown)}
          </span>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending}
            className="font-medium text-brand-bright transition-colors hover:text-white disabled:opacity-50"
          >
            {isResending ? "Sending..." : "Resend code"}
          </button>
        )}
      </div>
    </form>
  );
}
