"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getData, sendVoid } from "@/lib/api-client";
import type { NotificationPage } from "@/types/learning";

/**
 * One query key powers both the bell (first page, unread count) and the
 * notifications page; every mutation invalidates it so both stay in sync.
 */
export function useNotifications(page = 1, limit = 12) {
  return useQuery({
    queryKey: ["notifications", page, limit],
    queryFn: () =>
      getData<NotificationPage>({
        method: "GET",
        url: "/notification",
        params: { page, limit },
      }),
    refetchInterval: 60_000,
    retry: false,
  });
}

function useInvalidateNotifications() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["notifications"] });
}

export function useMarkNotificationRead() {
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: (id: number) =>
      sendVoid({ method: "POST", url: `/notification/${id}/read` }),
    onSuccess: invalidate,
  });
}

export function useMarkAllNotificationsRead() {
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: () => sendVoid({ method: "POST", url: "/notification/read-all" }),
    onSuccess: invalidate,
  });
}
