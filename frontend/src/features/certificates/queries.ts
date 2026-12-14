"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getData, sendData } from "@/lib/api-client";
import type { Certificate, CertificateVerification } from "@/types/learning";

/** Certificates earned by the signed-in student. */
export function useMyCertificates() {
  return useQuery({
    queryKey: ["certificates"],
    queryFn: () => getData<Certificate[]>({ method: "GET", url: "/certificate/mine" }),
    retry: false,
  });
}

/**
 * Issue (or fetch the existing) certificate for a finished course.
 * Idempotent on the server, so pressing it twice never duplicates.
 */
export function useIssueCertificate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (courseId: number) =>
      sendData<Certificate>({ method: "POST", url: "/certificate", data: { courseId } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["certificates"] }),
  });
}

/** Public verification lookup — works signed out. */
export function useVerifyCertificate(code: string) {
  return useQuery({
    queryKey: ["certificate", "verify", code],
    queryFn: () =>
      getData<CertificateVerification>({
        method: "GET",
        url: `/certificate/verify/${encodeURIComponent(code)}`,
      }),
    enabled: code.length > 0,
    retry: false,
  });
}
