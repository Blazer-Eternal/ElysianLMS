"use client";

import { useQuery } from "@tanstack/react-query";
import { getData } from "@/lib/api-client";
import type { AdminOrder, AdminUser } from "@/types/admin";
import type { OrderStatus, Course } from "@/types/course";

export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: () => getData<AdminUser[]>({ method: "GET", url: "/user" }),
    retry: false,
  });
}

export function useAdminOrders(status: OrderStatus) {
  return useQuery({
    queryKey: ["admin-orders", status],
    queryFn: () => getData<AdminOrder[]>({ method: "GET", url: `/order?status=${status}` }),
    retry: false,
  });
}

/**
 * Published courses for pickers (grants, report filters). The API caps
 * pages at 50, which covers the catalog sizes this console handles.
 */
export function useCoursePicker() {
  return useQuery({
    queryKey: ["admin", "course-picker"],
    queryFn: () => getData<Course[]>({ method: "GET", url: "/course?limit=50" }),
    staleTime: 60_000,
    retry: false,
  });
}
