"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { forgotPasswordSchema, type ForgotPasswordFormData } from "@/lib/validations";
import { ROUTES } from "@/constants/routes";
import { Button, FormField, Input } from "@/components/ui";

export function ForgotPasswordForm() {
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    setSubmittedEmail(data.email);
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="space-y-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-optimal/10">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="h-8 w-8 text-optimal"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"
            />
          </svg>
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-ink">
            Check your inbox
          </h3>
          <p className="text-sm text-muted">
            We sent a password reset link to{" "}
            <span className="font-medium text-ink">{submittedEmail}</span>
          </p>
        </div>
        <p className="text-xs text-muted-2">
          Didn&apos;t receive it? Check your spam folder or{" "}
          <button
            type="button"
            onClick={() => setIsSuccess(false)}
            className="font-medium text-brand hover:text-brand-bright transition-colors"
          >
            try again
          </button>
          .
        </p>
        <Link
          href={ROUTES.AUTH.LOGIN}
          className="block text-sm font-medium text-forest-text hover:text-ink transition-colors"
        >
          ← Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <FormField label="Email address" error={errors.email?.message} required>
        {(id, hasError) => (
          <Input
            id={id}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            hasError={hasError}
            autoFocus
            {...register("email")}
          />
        )}
      </FormField>

      <Button
        type="submit"
        isLoading={isSubmitting}
        fullWidth
        size="lg"
      >
        {isSubmitting ? "Sending link…" : "Send reset link"}
      </Button>

      <Link
        href={ROUTES.AUTH.LOGIN}
          className="block text-center text-sm font-medium text-forest-text hover:text-ink transition-colors"
      >
        ← Back to sign in
      </Link>
    </form>
  );
}
