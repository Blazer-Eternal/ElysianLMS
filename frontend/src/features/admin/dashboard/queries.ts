"use client";

/**
 * The console reads one endpoint: GET /dashboard/admin?range=.
 * The hook lives in features/dashboards/queries as the canonical
 * implementation (14 admin pages share its cache key), and is
 * re-exported here so the dashboard feature keeps the shape the
 * file-structure spec asks for without forking the request.
 */
export { useAdminDashboard } from "@/features/dashboards/queries";
