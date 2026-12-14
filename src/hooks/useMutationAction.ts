// @ts-nocheck
"use client";

import { useCallback } from "react";
import { toast } from "@/components/ui/toast";
import { runMutation } from "@/controllers/resourceController";

export function useMutationAction({ successMessage = "操作完成", errorMessage = "操作失敗", onSuccess } = {}) {
  return useCallback(
    async (action) => {
      const request = runMutation(action, { onSuccess, successMessage }).then((result) => {
        if (!result.ok) throw new Error(result.message || errorMessage);
        return result;
      });
      const result = await toast.promise(request, {
        loading: "處理中…",
        success: (response) => response.message || successMessage,
        error: (error) => ({
          description: error instanceof Error ? error.message : errorMessage,
          priority: "high",
        }),
      }).catch(() => null);
      return result?.data ?? null;
    },
    [errorMessage, onSuccess, successMessage]
  );
}
