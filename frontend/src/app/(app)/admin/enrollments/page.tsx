"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AdminGate } from "@/features/admin/admin-gate";
import {
  AdminSection,
  ChartPanel,
  Metric,
  MetricGrid,
  WaveNotice,
} from "@/features/admin/section";
import { useAdminDashboard } from "@/features/dashboards/queries";
import { useAdminUsers, useCoursePicker } from "@/features/admin/queries";
import { useEnrollmentGrants } from "@/features/admin/mutations";
import { Select } from "@/features/teaching/select";
import { Button } from "@/components/ui/button";
import { ErrorState, FormAlert, Skeleton } from "@/components/ui/primitives";
import { CurlyLine, BarStrip } from "@/components/charts";
import { toApiError } from "@/lib/api-client";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/components/providers/toast-provider";

/**
 * Platform-wide enrollments: how the seats fill over time, and the
 * comp/scholarship desk where an admin hands a seat to a named account
 * without going through checkout. The grant runs through the same
 * endpoint the checkout-free flow uses, so the roster it lands on is
 * the real one.
 */

export default function AdminEnrollmentsPage() {
  const dashboard = useAdminDashboard();
  const users = useAdminUsers();
  const picker = useCoursePicker();
  const grant = useEnrollmentGrants();
  const { push } = useToast();

  const [userId, setUserId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [formError, setFormError] = useState("");

  const students = useMemo(
    () => (users.data ?? []).filter((user) => user.role === "student"),
    [users.data]
  );

  const series = useMemo(
    () =>
      (dashboard.data?.analytics.enrollments ?? []).map((point) => ({
        label: point.date.slice(5),
        value: point.value,
        hint: point.date,
      })),
    [dashboard.data]
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!userId || !courseId) {
      setFormError("Pick both a student and a course.");
      return;
    }
    grant.mutate(
      { userId: Number(userId), courseId: Number(courseId) },
      {
        onSuccess: () => {
          push("Enrollment granted.", "success");
          setCourseId("");
        },
        onError: (error) => setFormError(toApiError(error).message),
      }
    );
  };

  const data = dashboard.data;

  return (
    <AdminGate>
      <AdminSection
        eyebrow="Academic management"
        title="Enrollments"
        description="Seats taken across the platform, and the grant desk for comps and scholarships that never touch checkout."
      >
        {dashboard.isLoading ? (
          <div className="flex flex-col gap-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : dashboard.isError || !data ? (
          <ErrorState
            title={toApiError(dashboard.error).status === 403 ? "Admins only" : "Enrollments unavailable"}
            description={toApiError(dashboard.error).message}
          />
        ) : (
          <>
            <MetricGrid>
              <Metric
                label="Enrollments"
                value={data.totals.enrollments}
                hint="all seats, all time"
                icon="clipboard"
              />
              <Metric
                label="New, 7 days"
                value={data.growth.enrollments7d}
                hint="vs. the week before"
                icon="clock"
              />
              <Metric
                label="Completion"
                value={`${data.analytics.completionRate}%`}
                hint="lessons finished per enrolled course"
                tone={data.analytics.completionRate >= 50 ? "positive" : "attention"}
                icon="checklist"
              />
              <Metric
                label="Active learners, 7d"
                value={data.analytics.activeUsers7d}
                hint="signed in and moving"
                icon="pulse"
              />
            </MetricGrid>

            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <ChartPanel
                title="Enrollment curve"
                subtitle="Day by day across the selected window."
              >
                <CurlyLine data={series} ariaLabel="Enrollments over time" />
              </ChartPanel>

              <ChartPanel
                title="Recent volume"
                subtitle="Daily counts as raw bars, for the days that actually moved."
              >
                <BarStrip data={series.slice(-24)} ariaLabel="Recent daily enrollments" />
                <dl className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-(--radius-control) border border-line bg-surface-muted px-3 py-2.5">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                      best day
                    </dt>
                    <dd className="mt-1 font-mono text-lg tabular-nums text-ink">
                      {Math.max(0, ...series.map((point) => point.value))}
                    </dd>
                  </div>
                  <div className="rounded-(--radius-control) border border-line bg-surface-muted px-3 py-2.5">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                      daily average
                    </dt>
                    <dd className="mt-1 font-mono text-lg tabular-nums text-ink">
                      {series.length
                        ? Math.round(
                            series.reduce((sum, point) => sum + point.value, 0) / series.length
                          )
                        : 0}
                    </dd>
                  </div>
                </dl>
              </ChartPanel>
            </div>

            <ChartPanel
              title="Grant an enrollment"
              subtitle="Comps and scholarships. The seat lands on the roster immediately; revoking paid seats belongs to a refund instead."
            >
              <form onSubmit={submit} className="flex flex-col gap-4">
                {formError ? <FormAlert message={formError} /> : null}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select
                    label="Student"
                    value={userId}
                    onChange={(event) => setUserId(event.target.value)}
                    hint={
                      users.isLoading
                        ? "Loading roster…"
                        : `${students.length} student accounts`
                    }
                  >
                    <option value="">Choose an account…</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.name} ({student.email})
                      </option>
                    ))}
                  </Select>
                  <Select
                    label="Course"
                    value={courseId}
                    onChange={(event) => setCourseId(event.target.value)}
                    hint={
                      picker.isLoading
                        ? "Loading catalog…"
                        : `${picker.data?.length ?? 0} published courses`
                    }
                  >
                    <option value="">Choose a course…</option>
                    {(picker.data ?? []).map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title} · {formatPrice(course.price)}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="submit"
                    iconStart="plus"
                    loading={grant.isPending}
                    disabled={grant.isPending}
                  >
                    Grant seat
                  </Button>
                  <span className="text-[13px] text-ink-muted">
                    {userId && courseId
                      ? "One seat, no charge, on the record."
                      : "Both fields are required."}
                  </span>
                </div>
              </form>
            </ChartPanel>

            <WaveNotice
              title="Enrollment ledger & revocation"
              points={[
                "Every seat with its origin (purchase, grant, promotion), paginated",
                "One-click revoke for free and granted seats",
                "Per-course roster already exists on each course's staff view",
              ]}
            >
              There is no platform-wide enrollment listing endpoint yet:
              rosters are scoped per course and the dashboard only
              counts. The grant above is real; the ledger it would feed
              arrives with the reporting wave.
            </WaveNotice>
          </>
        )}
      </AdminSection>
    </AdminGate>
  );
}
