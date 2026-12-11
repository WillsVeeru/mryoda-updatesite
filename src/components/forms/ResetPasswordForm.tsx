"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { resetPasswordSchema, type ResetPasswordFormData } from "@/lib/validations";
import { ROUTES } from "@/constants/routes";
import { Button, FormField, PasswordInput } from "@/components/ui";

export function ResetPasswordForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = (_data: ResetPasswordFormData) => {
    router.push(ROUTES.AUTH.LOGIN);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <FormField label="New password" error={errors.password?.message} required>
        {(id, hasError) => (
          <PasswordInput
            id={id}
            autoComplete="new-password"
            placeholder="Create a strong password"
            hasError={hasError}
            autoFocus
            {...register("password")}
          />
        )}
      </FormField>

      <FormField
        label="Confirm new password"
        error={errors.confirmPassword?.message}
        required
      >
        {(id, hasError) => (
          <PasswordInput
            id={id}
            autoComplete="new-password"
            placeholder="Repeat your new password"
            hasError={hasError}
            {...register("confirmPassword")}
          />
        )}
      </FormField>

      <ul className="space-y-1 rounded-xl bg-card-2 px-4 py-3 text-xs text-muted">
        <li className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-muted-2" aria-hidden="true" />
          At least 8 characters
        </li>
        <li className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-muted-2" aria-hidden="true" />
          One uppercase letter
        </li>
        <li className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-muted-2" aria-hidden="true" />
          One lowercase letter and one number
        </li>
      </ul>

      <Button
        type="submit"
        isLoading={isSubmitting}
        fullWidth
        size="lg"
      >
        {isSubmitting ? "Resetting…" : "Reset password"}
      </Button>
    </form>
  );
}
