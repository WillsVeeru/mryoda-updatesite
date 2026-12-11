"use client";

import { useState, useCallback } from "react";
import type { ApiError } from "@/types/api.types";

interface UseFormSubmitReturn {
  isLoading: boolean;
  serverError: string | null;
  clearError: () => void;
  execute: <T>(promise: Promise<T>) => Promise<T | null>;
}

export function useFormSubmit(): UseFormSubmitReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const clearError = useCallback(() => setServerError(null), []);

  const execute = useCallback(async <T>(promise: Promise<T>): Promise<T | null> => {
    try {
      setIsLoading(true);
      setServerError(null);
      return await promise;
    } catch (err) {
      const apiError = err as ApiError;
      setServerError(
        apiError.message ?? "An unexpected error occurred. Please try again."
      );
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { isLoading, serverError, clearError, execute };
}
