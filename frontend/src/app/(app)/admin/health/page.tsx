"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminGate } from "@/features/admin/admin-gate";
import {
  AdminSection,
  Metric,
  MetricGrid,
  WaveNotice,
} from "@/features/admin/section";
import { useAdminDashboard } from "@/features/dashboards/queries";
import { apiClient, toApiError } from "@/lib/api-client";
import { Badge, ErrorState, Skeleton } from "@/components/ui/primitives";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn, formatDate } from "@/lib/utils";

/**
 * Liveness for the platform itself. Two probes: a real round trip to
 * the API's health endpoint (timed here, so the latency number is
 * measured, not claimed) and the dashboard's own component checks.
 * Both refetch on their own cadence; nothing on this page is static.
 */

interface PingResult {
  status: string;
  dbTime: string;
  latencyMs: number;
}

function useHealthPing() {
  return useQuery({
    queryKey: ["admin", "health-ping"],
    queryFn: async (): Promise<PingResult> => {
      const started = performance.now();
      const response = await apiClient.get<{ status: string; dbTime: string }>(
        "/health"
      );
      return {
        ...response.data,
        latencyMs: Math.round(performance.now() - started),
      };
    },
    refetchInterval: 30_000,
    retry: false,
  });
}

const STATUS_TONE: Record<string, "positive" | "attention" | "negative"> = {
  operational: "positive",
  attention: "attention",
  critical: "negative",
};

const STATUS_ICON: Record<string, IconName> = {
  operational: "check",
  attention: "alert",
  critical: "alert",
};

export default function AdminHealthPage() {
  const ping = useHealthPing();
  const dashboard = useAdminDashboard();

  const checks = useMemo(
    () => dashboard.data?.systemHealth ?? [],
    [dashboard.data]
  );
  const flags = dashboard.data?.riskFlags;

  const summary = useMemo(() => {
    const critical = checks.filter((item) => item.status === "critical").length;
    const attention = checks.filter((item) => item.status === "attention").length;
    if (critical > 0) return { label: "degraded", tone: "negative" as const };
    if (attention > 0) return { label: "watch", tone: "attention" as const };
    if (checks.length > 0)
      return { label: "operational", tone: "positive" as const };
    return { label: "unknown", tone: "neutral" as const };
  }, [checks]);

  const flagCount =
    (flags?.emptyContentCourses.length ?? 0) +
    (flags?.paidOrdersWithoutEnrollment ?? 0);

  return (
    <AdminGate>
      <AdminSection
        eyebrow="System"
        title="System Health"
        description="Live probes against the API and the data layer, plus the platform's own risk flags. Refreshes every thirty seconds."
        actions={
          <button
            type="button"
            onClick={() => {
              void ping.refetch();
              void dashboard.refetch();
            }}
            className="link-underline flex items-center gap-1.5 text-sm text-pine"
          >
            <Icon name="refresh" size={15} />
            Probe again
          </button>
        }
      >
        <MetricGrid>
          <Metric
            label="API"
            value={
              ping.isLoading
                ? "…"
                : ping.isError
                  ? "down"
                  : (ping.data?.status ?? "unknown")
            }
            hint={
              ping.isError
                ? toApiError(ping.error).message
                : `round trip ${ping.data?.latencyMs ?? "—"} ms`
            }
            tone={
              ping.isError ? "negative" : ping.data?.status === "ok" ? "positive" : "neutral"
            }
            icon="pulse"
          />
          <Metric
            label="Database"
            value={
              ping.isLoading
                ? "…"
                : ping.isError
                  ? "unreachable"
                  : "connected"
            }
            hint={
              ping.data?.dbTime
                ? `server clock ${formatDate(ping.data.dbTime)}`
                : "checked through the health endpoint"
            }
            tone={ping.isError ? "negative" : "positive"}
            icon="layers"
          />
          <Metric
            label="Components"
            value={summary.label}
            hint={`${checks.length} checks from the dashboard`}
            tone={summary.tone}
            icon="shield"
          />
          <Metric
            label="Risk flags"
            value={flagCount}
            hint="content and reconciliation anomalies"
            tone={flagCount > 0 ? "attention" : "positive"}
            icon="alert"
          />
        </MetricGrid>

        {dashboard.isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : dashboard.isError ? (
          <ErrorState
            title="Component checks unavailable"
            description={toApiError(dashboard.error).message}
          />
        ) : (
          <div className="rounded-card border border-line bg-surface">
            <div className="border-b border-line px-5 py-4 sm:px-6">
              <h3 className="font-sans text-[15px] font-semibold text-ink">
                Component checks
              </h3>
              <p className="text-[13px] text-ink-muted">
                Each subsystem reports its own state with the reason attached.
              </p>
            </div>
            <ul className="divide-y divide-line">
              {checks.map((item) => {
                const tone = STATUS_TONE[item.status] ?? "attention";
                return (
                  <li
                    key={item.key}
                    className="flex flex-wrap items-start gap-x-4 gap-y-1.5 px-5 py-4 sm:px-6"
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
                        tone === "positive"
                          ? "bg-pine-soft text-pine"
                          : tone === "attention"
                            ? "bg-amber-soft text-amber"
                            : "bg-clay-soft text-clay"
                      )}
                    >
                      <Icon name={STATUS_ICON[item.status] ?? "alert"} size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink">{item.label}</p>
                      <p className="text-[13px] leading-5 text-ink-muted">
                        {item.detail}
                      </p>
                    </div>
                    <Badge tone={tone === "positive" ? "positive" : tone === "attention" ? "attention" : "negative"}>
                      {item.status}
                    </Badge>
                  </li>
                );
              })}
              {checks.length === 0 ? (
                <li className="px-5 py-6 text-center text-sm text-ink-muted sm:px-6">
                  No component checks were reported.
                </li>
              ) : null}
            </ul>
          </div>
        )}

        {flags && flagCount > 0 ? (
          <div className="rounded-card border border-clay/40 bg-clay-soft px-5 py-4 sm:px-6">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-clay">
              <Icon name="alert" size={13} />
              Risk flags
            </p>
            <ul className="mt-2.5 flex flex-col gap-1.5 text-sm text-ink">
              {flags.emptyContentCourses.length > 0 ? (
                <li>
                  {flags.emptyContentCourses.length} published or pending
                  course
                  {flags.emptyContentCourses.length === 1 ? "" : "s"} with zero
                  lessons.{" "}
                  <a href="/admin/courses" className="link-underline text-clay">
                    Open the catalog
                  </a>
                </li>
              ) : null}
              {flags.paidOrdersWithoutEnrollment > 0 ? (
                <li>
                  {flags.paidOrdersWithoutEnrollment} paid order
                  {flags.paidOrdersWithoutEnrollment === 1 ? "" : "s"} never
                  produced an enrollment.{" "}
                  <a href="/admin/orders" className="link-underline text-clay">
                    Reconcile
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}

        <WaveNotice
          title="Historical uptime & alerting"
          points={[
            "Probe history with p95 latency over 30 days",
            "Threshold alerts: page someone when the database blinks",
            "Error-rate feed from the API, grouped by route",
            "Maintenance windows that silence the pager",
          ]}
        >
          Today the probes above are live but forgetful: each reading
          exists only while it is on screen. Persisting them needs the
          jobs infrastructure that also runs reports.
        </WaveNotice>
      </AdminSection>
    </AdminGate>
  );
}
