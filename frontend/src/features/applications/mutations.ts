"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sendVoid, toApiError } from "@/lib/api-client";
import { useToast } from "@/components/providers/toast-provider";

function useNotifyError() {
  const { push } = useToast();
  return (error: unknown) => push(toApiError(error).message, "error");
}

export interface ApplicationInput {
  headline: string;
  expertise: string;
  qualifications: string;
  note?: string | null;
}

/** POST /instructor-application — open to any signed-in student. */
export function useSubmitApplication() {
  const queryClient = useQueryClient();
  const { push } = useToast();
  const onError = useNotifyError();

  return useMutation({
    mutationFn: (data: ApplicationInput) =>
      sendVoid({ method: "POST", url: "/instructor-application", data }),
    onSuccess: (message) => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      push(message || "Application submitted for review", "success");
    },
    onError,
  });
}

/** PATCH /instructor-application/:id/(approve|reject) — admin decision. */
export function useReviewApplication() {
  const queryClient = useQueryClient();
  const onError = useNotifyError();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["applications"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["admin-users"] });
  };

  const approve = useMutation({
    mutationFn: ({ id, reviewNote }: { id: number; reviewNote?: string }) =>
      sendVoid({ method: "PATCH", url: `/instructor-application/${id}/approve`, data: { reviewNote } }),
    onSuccess: invalidate,
    onError,
  });

  const reject = useMutation({
    mutationFn: ({ id, reviewNote }: { id: number; reviewNote?: string }) =>
      sendVoid({ method: "PATCH", url: `/instructor-application/${id}/reject`, data: { reviewNote } }),
    onSuccess: invalidate,
    onError,
  });

  return { approve, reject };
}
