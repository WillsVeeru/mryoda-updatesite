"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { loginSchema, type LoginFormData } from "@/lib/validations";
import { useAuth } from "@/context/auth.context";
import { ROUTES } from "@/constants/routes";
import { Button, FormField, Input, PasswordInput } from "@/components/ui";

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (_data: LoginFormData) => {
    login();
    router.push(ROUTES.DASHBOARD);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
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

      <FormField label="Password" error={errors.password?.message} required>
        {(id, hasError) => (
          <PasswordInput
            id={id}
            autoComplete="current-password"
            placeholder="Enter your password"
            hasError={hasError}
            {...register("password")}
          />
        )}
      </FormField>

      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-2">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-hair-strong accent-brand"
          />
          Remember me
        </label>
        <Link
          href={ROUTES.AUTH.FORGOT_PASSWORD}
          className="text-sm font-medium text-brand-bright hover:text-white transition-colors"
        >
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        isLoading={isSubmitting}
        fullWidth
        size="lg"
        className="mt-2"
      >
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>

      <p className="text-center text-sm text-forest-text">
        Don&apos;t have an account?{" "}
        <Link
          href={ROUTES.AUTH.REGISTER}
          className="font-medium text-brand-bright transition-colors hover:text-white"
        >
          Create account
        </Link>
      </p>
    </form>
  );
}
