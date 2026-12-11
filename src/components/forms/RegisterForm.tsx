"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { registerSchema, type RegisterFormData } from "@/lib/validations";
import { useAuth } from "@/context/auth.context";
import { ROUTES } from "@/constants/routes";
import { Button, FormField, Input, PasswordInput } from "@/components/ui";

export function RegisterForm() {
  const router = useRouter();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (_data: RegisterFormData) => {
    login();
    router.push(ROUTES.DASHBOARD);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-2" noValidate>
      <div className="grid grid-cols-2 gap-2">
        <FormField
          label="First name"
          error={errors.firstName?.message}
          required
        >
          {(id, hasError) => (
            <Input
              id={id}
              autoComplete="given-name"
              placeholder="John"
              hasError={hasError}
              {...register("firstName")}
            />
          )}
        </FormField>

        <FormField
          label="Last name"
          error={errors.lastName?.message}
          required
        >
          {(id, hasError) => (
            <Input
              id={id}
              autoComplete="family-name"
              placeholder="Doe"
              hasError={hasError}
              {...register("lastName")}
            />
          )}
        </FormField>
      </div>

      <FormField label="Email address" error={errors.email?.message} required>
        {(id, hasError) => (
          <Input
            id={id}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            hasError={hasError}
            {...register("email")}
          />
        )}
      </FormField>

      <FormField
        label="Phone number"
        error={errors.phone?.message}
        required
      >
        {(id, hasError) => (
          <Input
            id={id}
            type="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210 (include country code)"
            hasError={hasError}
            {...register("phone")}
          />
        )}
      </FormField>

      <FormField label="Password" error={errors.password?.message} required>
        {(id, hasError) => (
          <PasswordInput
            id={id}
            autoComplete="new-password"
            placeholder="Create a strong password"
            hasError={hasError}
            {...register("password")}
          />
        )}
      </FormField>

      <FormField
        label="Confirm password"
        error={errors.confirmPassword?.message}
        required
      >
        {(id, hasError) => (
          <PasswordInput
            id={id}
            autoComplete="new-password"
            placeholder="Repeat your password"
            hasError={hasError}
            {...register("confirmPassword")}
          />
        )}
      </FormField>

      <div className="pt-0">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-2">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-hair-strong accent-brand"
            {...register("acceptTerms")}
          />
          <span>
            I agree to the{" "}
            <a
              href="/terms"
              className="font-medium text-brand hover:text-brand-bright underline-offset-2 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms of Service
            </a>{" "}
            and{" "}
            <a
              href="/privacy"
              className="font-medium text-brand hover:text-brand-bright underline-offset-2 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </a>
          </span>
        </label>
        {errors.acceptTerms && (
          <p role="alert" className="mt-1.5 text-xs text-attention">
            {errors.acceptTerms.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        isLoading={isSubmitting}
        fullWidth
        size="lg"
      >
        {isSubmitting ? "Creating account…" : "Create account"}
      </Button>

      <p className="text-center text-sm text-forest-text">
        Already have an account?{" "}
        <Link
          href={ROUTES.AUTH.LOGIN}
          className="font-medium text-brand-bright transition-colors hover:text-white"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
