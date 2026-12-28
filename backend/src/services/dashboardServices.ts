import { CourseStatusEnum } from "../enums/courseStatusEnum";
import { OrderStatusEnum } from "../enums/orderStatusEnum";
import { JwtPayload } from "../interfaces";
import {
  DashboardRepository,
  InstructorApplicationRepository,
  ProgressRepository,
  SeriesRow,
  StudentCourseRow,
} from "../repositories";

// Three dashboards, each scoped by identity rather than by coarse role:
//   - student: rows keyed to user_id only
//   - teacher: courses owned OR staffed (so a TA with role=student sees theirs)
//   - admin:   platform-wide, gated at the route with grantRole(admin)
// Query-count discipline: grouped/aggregate SQL, no per-row fan-out.

const RECENT_ATTEMPTS = 8;
const UNREVIEWED_LIMIT = 6;
const WEAKEST_QUESTION_LIMIT = 10;
const RECENT_ENROLLMENTS = 10;
const QUEUE_LIMIT = 10;
// "Continue learning" only probes the most recent enrollments — enough to
// find a resume point without walking the student's whole history.
const RESUME_PROBE_LIMIT = 5;
// Analytics caps: bounded payloads even for power users with years of history.
const STUDY_EVENT_LIMIT = 1500;
const UPCOMING_LIMIT = 8;
const ACHIEVEMENT_LIMIT = 6;
const RECOMMENDED_LIMIT = 6;
const TREND_DAYS = 30;
const ACTIVE_WINDOW_DAYS = 7;
const PASSED_RECENT_DAYS = 30;
const STUDY_WINDOW_DAYS = 90;
const ACTIVITY_FEED_LIMIT = 12;

export type AdminRange = "7d" | "30d" | "90d" | "12m";

const DAY_MS = 86400000;

const toNumber = (value: string | number | null | undefined): number =>
  value === null || value === undefined ? 0 : Number(value);

const round1 = (value: number): number => Math.round(value * 10) / 10;

const daysAgo = (days: number): Date => new Date(Date.now() - days * DAY_MS);

// UTC calendar days (YYYY-MM-DD), oldest first — the x-axis every daily
// series is zero-filled against, so a quiet day renders as a real zero
// instead of a gap the client would have to guess about.
const lastUtcDays = (count: number): string[] => {
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Array.from(
    { length: count },
    (_, i) => new Date(today - (count - 1 - i) * DAY_MS).toISOString().slice(0, 10)
  );
};

// Same idea at month granularity: the 12m view buckets by month start so a
// month without data still occupies one slot on the axis.
const lastUtcMonths = (count: number): string[] => {
  const now = new Date();
  return Array.from(
    { length: count },
    (_, i) =>
      new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1 - i), 1))
        .toISOString()
        .slice(0, 10)
  );
};

// The admin window: labels to render, the since bound for every bucketed
// query, and the to_char format that produces matching bucket keys.
const buildRangeBuckets = (range: AdminRange): { labels: string[]; since: Date; labelFormat: string } => {
  if (range === "12m") {
    const labels = lastUtcMonths(12);
    return { labels, since: new Date(`${labels[0]}T00:00:00.000Z`), labelFormat: "YYYY-MM-01" };
  }
  const labels = lastUtcDays(range === "7d" ? 7 : range === "90d" ? 90 : 30);
  return { labels, since: new Date(`${labels[0]}T00:00:00.000Z`), labelFormat: "YYYY-MM-DD" };
};

const zeroFill = (labels: string[], rows: SeriesRow[]): Array<{ date: string; value: number }> => {
  const byDate = new Map(rows.map((r) => [r.date, toNumber(r.value)]));
  return labels.map((date) => ({ date, value: byDate.get(date) ?? 0 }));
};

// Same-shape empty series the empty-teacher path returns, so the client can
// render the analytics block without a null check.
const emptyTrend = (labels: string[]): Array<{ date: string; value: number }> =>
  labels.map((date) => ({ date, value: 0 }));

const percentOf = (part: number, whole: number): number =>
  whole === 0 ? 0 : Math.round((part / whole) * 100);

export class DashboardServices {
  private dashboardRepository = new DashboardRepository();
  private progressRepository = new ProgressRepository();
  private applicationRepository = new InstructorApplicationRepository();

  // ---------- Student ----------

  public async getStudentDashboard(user: JwtPayload) {
    const courses = await this.dashboardRepository.getStudentCourses(user.userId);

    const summary = {
      enrolled: courses.length,
      completed: courses.filter((c) => c.totalLessons > 0 && c.completedLessons >= c.totalLessons).length,
      inProgress: courses.filter((c) => c.completedLessons > 0 && c.completedLessons < c.totalLessons).length,
      averageProgress:
        courses.length === 0
          ? 0
          : Math.round(
              courses.reduce(
                (sum, c) =>
                  sum + (c.totalLessons === 0 ? 0 : (c.completedLessons / c.totalLessons) * 100),
                0
              ) / courses.length
            ),
    };

    const [continueLearning, pendingOrder, recentAttempts, quizSummary, unreviewedCourses] =
      await Promise.all([
        this.findResumePoint(user.userId, courses),
        this.dashboardRepository.getLatestPendingOrder(user.userId),
        this.dashboardRepository.getRecentAttempts(user.userId, RECENT_ATTEMPTS),
        this.dashboardRepository.getQuizSummary(user.userId),
        this.dashboardRepository.getUnreviewedCourses(user.userId, UNREVIEWED_LIMIT),
      ]);

    // Everything below is derived from the same filtered enrollment set as
    // summary, so the overview numbers can never disagree with the course list.
    const inProgressCourseIds = courses
      .filter((c) => c.completedLessons > 0 && c.completedLessons < c.totalLessons)
      .map((c) => c.id);
    const completedIds = new Set(
      courses.filter((c) => c.totalLessons > 0 && c.completedLessons >= c.totalLessons).map((c) => c.id)
    );

    const [
      studyEvents,
      certificatesEarned,
      pendingQuizzes,
      continueMeta,
      completedCourseDates,
      passedAttempts,
      certificates,
      unattemptedQuizzes,
      recommendedCourses,
      subjectProgress,
    ] = await Promise.all([
      this.dashboardRepository.getStudyEvents(user.userId, daysAgo(STUDY_WINDOW_DAYS), STUDY_EVENT_LIMIT),
      this.dashboardRepository.countCertificates(user.userId),
      this.dashboardRepository.countPendingQuizzes(user.userId, inProgressCourseIds),
      continueLearning
        ? this.dashboardRepository.getContinueMeta(user.userId, continueLearning.courseId)
        : Promise.resolve(null),
      this.dashboardRepository.getCompletedCourseDates(user.userId),
      this.dashboardRepository.getPassedAttempts(user.userId, daysAgo(PASSED_RECENT_DAYS), ACHIEVEMENT_LIMIT),
      this.dashboardRepository.getCertificates(user.userId, ACHIEVEMENT_LIMIT),
      this.dashboardRepository.getUnattemptedQuizzes(user.userId, inProgressCourseIds, UPCOMING_LIMIT),
      this.dashboardRepository.getRecommendedCourses(user.userId, RECOMMENDED_LIMIT),
      this.dashboardRepository.getSubjectProgress(user.userId),
    ]);

    const completedAtByCourse = new Map(completedCourseDates.map((r) => [r.courseId, r.completedAt]));

    // Fixed minute estimates per event kind; real study time is never tracked
    // in the browser. The client derives streaks/hours from these timestamps
    // in the student's own timezone.
    const studyEventsOut = studyEvents
      .map((e) => ({ at: e.at.toISOString(), kind: e.kind, minutes: e.minutes }))
      .sort((a, b) => a.at.localeCompare(b.at));

    const resume = continueLearning
      ? {
          ...continueLearning,
          percent:
            continueMeta && continueMeta.totalLessons > 0
              ? Math.round((continueMeta.completedLessons / continueMeta.totalLessons) * 100)
              : 0,
          completedLessons: continueMeta?.completedLessons ?? 0,
          totalLessons: continueMeta?.totalLessons ?? 0,
          courseThumbnailUrl: continueMeta?.courseThumbnailUrl ?? null,
          lastActivityAt: continueMeta?.lastActivityAt
            ? continueMeta.lastActivityAt.toISOString()
            : null,
        }
      : null;

    // Spec order is the sort order: quizzes first (they are actionable now),
    // then the payment gate, then the review nudge — capped to one screen.
    const upcomingActivities = [
      ...unattemptedQuizzes.map((q) => ({
        id: `quiz-${q.quizId}`,
        kind: "quiz",
        title: q.quizTitle,
        context: q.courseTitle,
        action: "Start",
        href: `/learn/${q.courseId}/quiz/${q.quizId}`,
        meta: `Quiz · pass ${q.passScore}%`,
        dueAt: null,
      })),
      ...(pendingOrder
        ? [
            {
              id: `order-${pendingOrder.id}`,
              kind: "order",
              title: pendingOrder.courseTitle,
              context: `Order #${pendingOrder.id}`,
              action: "View",
              href: "/orders",
              meta: `Payment pending · ${toNumber(pendingOrder.amount)}`,
              dueAt: null,
            },
          ]
        : []),
      ...unreviewedCourses
        .filter((c) => completedIds.has(c.id))
        .map((c) => ({
          id: `review-${c.id}`,
          kind: "review",
          title: c.title,
          context: "Course",
          action: "Submit",
          href: `/courses/${c.slug}`,
          meta: "Course finished · review it",
          dueAt: null,
        })),
    ].slice(0, UPCOMING_LIMIT);

    const recentAchievements = [
      ...certificates.map((c) => ({
        kind: "certificate",
        title: c.courseTitle,
        detail: `Code ${c.code}`,
        date: c.issuedAt.toISOString(),
        href: `/verify/${c.code}`,
      })),
      ...courses
        .filter((c) => completedIds.has(c.id))
        .map((c) => ({
          kind: "course",
          title: c.title,
          detail: "All lessons completed",
          date: (completedAtByCourse.get(c.id) ?? c.enrolledAt).toISOString(),
          href: `/courses/${c.slug}`,
        })),
      ...passedAttempts.map((a) => ({
        kind: "quiz",
        title: a.quizTitle,
        detail: `Score ${a.score}%`,
        date: a.submittedAt.toISOString(),
        href: `/learn/${a.courseId}`,
      })),
    ]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, ACHIEVEMENT_LIMIT);

    return {
      summary,
      overview: {
        enrolledCourses: summary.enrolled,
        completedCourses: summary.completed,
        inProgressCourses: summary.inProgress,
        averageProgress: summary.averageProgress,
        lessonsCompleted: courses.reduce((sum, c) => sum + c.completedLessons, 0),
        quizzesAttempted: quizSummary.total,
        quizzesPassed: quizSummary.passed,
        averageQuizScore: quizSummary.averageScore,
        certificatesEarned,
        pendingQuizzes,
      },
      courses: courses.map((c) => ({
        id: c.id,
        title: c.title,
        slug: c.slug,
        thumbnailUrl: c.thumbnailUrl,
        price: toNumber(c.price),
        status: c.status,
        enrolledAt: c.enrolledAt,
        totalLessons: c.totalLessons,
        completedLessons: c.completedLessons,
        percent: c.totalLessons === 0 ? 0 : Math.round((c.completedLessons / c.totalLessons) * 100),
      })),
      continueLearning: resume,
      studyEvents: studyEventsOut,
      upcomingActivities,
      recentAchievements,
      recommendedCourses: recommendedCourses.map((c) => ({
        id: c.id,
        title: c.title,
        slug: c.slug,
        thumbnailUrl: c.thumbnailUrl,
        price: toNumber(c.price),
        category: c.category ?? "",
        rating: round1(toNumber(c.rating)),
        lessons: c.lessons,
        reason: c.category
          ? c.categoryOverlap > 0
            ? `Because you're learning ${c.category}`
            : `Popular in ${c.category}`
          : "Trending on Elysian",
      })),
      subjectProgress: subjectProgress.map((s) => ({
        category: s.category,
        courses: s.courses,
        percent: s.percent,
      })),
      pendingOrder: pendingOrder
        ? {
            id: pendingOrder.id,
            amount: toNumber(pendingOrder.amount),
            status: pendingOrder.status,
            createdAt: pendingOrder.createdAt,
            course: {
              id: pendingOrder.courseId,
              title: pendingOrder.courseTitle,
              slug: pendingOrder.courseSlug,
            },
          }
        : null,
      quizSummary: {
        totalAttempts: quizSummary.total,
        passedAttempts: quizSummary.passed,
        averageScore: quizSummary.averageScore,
      },
      recentAttempts: recentAttempts.map((a) => ({
        id: a.id,
        score: a.score,
        passed: a.passed,
        submittedAt: a.submittedAt,
        quizId: a.quizId,
        quizTitle: a.quizTitle,
        courseId: a.courseId,
        courseTitle: a.courseTitle,
      })),
      unreviewedCourses: unreviewedCourses.map((c) => ({
        id: c.id,
        title: c.title,
        slug: c.slug,
        thumbnailUrl: c.thumbnailUrl,
      })),
    };
  }

  // First incomplete lesson of the most recently enrolled course that still
  // has one; null when everything the student touches is finished.
  private async findResumePoint(userId: number, courses: StudentCourseRow[]) {
    const candidates = courses.slice(0, RESUME_PROBE_LIMIT);
    if (candidates.length === 0) return null;

    const outline = await this.dashboardRepository.getCourseOutline(candidates.map((c) => c.id));
    if (outline.length === 0) return null;

    const completed = new Set(await this.progressRepository.findCompletedLessonIds(
      userId,
      outline.map((r) => r.lessonId)
    ));

    // candidates are already in enrolled_at DESC order
    for (const course of candidates) {
      const next = outline.find((r) => r.courseId === course.id && !completed.has(r.lessonId));
      if (next) {
        return {
          courseId: next.courseId,
          courseTitle: course.title,
          sectionId: next.sectionId,
          sectionTitle: next.sectionTitle,
          lessonId: next.lessonId,
          lessonTitle: next.lessonTitle,
        };
      }
    }
    return null;
  }

  // ---------- Teacher / TA ----------

  public async getTeacherDashboard(user: JwtPayload) {
    const courseIds = await this.dashboardRepository.getManagedCourseIds(user.userId);
    const trendDates = lastUtcDays(TREND_DAYS);

    const empty = {
      summary: {
        totalCourses: 0,
        published: 0,
        pending: 0,
        draft: 0,
        rejected: 0,
        archived: 0,
        totalStudents: 0,
        totalEnrollments: 0,
        totalLessons: 0,
      },
      courses: [] as unknown[],
      analytics: {
        enrollmentTrend: emptyTrend(trendDates),
        revenueTrend: emptyTrend(trendDates),
        topCourses: [] as unknown[],
        completionRate: 0,
        averageRating: 0,
        passRate: 0,
        activeStudents7d: 0,
      },
      quizAnalytics: { quizzes: [] as unknown[], weakestQuestions: [] as unknown[] },
      recentEnrollments: [] as unknown[],
    };
    if (courseIds.length === 0) return empty;

    const trendSince = new Date(`${trendDates[0]}T00:00:00.000Z`);

    const [
      courses,
      statusCounts,
      totals,
      quizStats,
      weakestQuestions,
      recentEnrollments,
      enrollmentTrend,
      revenueTrend,
      topCourses,
      completionCounts,
      averageRatingRow,
      passCounts,
      activeStudents,
    ] = await Promise.all([
      this.dashboardRepository.getManagedCourses(courseIds),
      this.dashboardRepository.getCourseStatusCounts(courseIds),
      this.dashboardRepository.getEnrollmentTotals(courseIds),
      this.dashboardRepository.getQuizStats(courseIds),
      this.dashboardRepository.getWeakestQuestions(courseIds, WEAKEST_QUESTION_LIMIT),
      this.dashboardRepository.getRecentEnrollments(courseIds, RECENT_ENROLLMENTS),
      this.dashboardRepository.getEnrollmentTrend(trendSince, "YYYY-MM-DD", courseIds),
      this.dashboardRepository.getRevenueTrend(courseIds, trendSince),
      this.dashboardRepository.getTopCourses(5, courseIds),
      this.dashboardRepository.getCompletionCounts(courseIds),
      this.dashboardRepository.getAverageRating(courseIds),
      this.dashboardRepository.getPassCounts(courseIds),
      this.dashboardRepository.getActiveUserCount(daysAgo(ACTIVE_WINDOW_DAYS), courseIds),
    ]);

    // zero-fill every status so the UI never has to guess missing keys
    const byStatus: Record<string, number> = {
      [CourseStatusEnum.draft]: 0,
      [CourseStatusEnum.pending]: 0,
      [CourseStatusEnum.published]: 0,
      [CourseStatusEnum.rejected]: 0,
      [CourseStatusEnum.archived]: 0,
    };
    for (const row of statusCounts) byStatus[row.status] = row.count;

    return {
      summary: {
        totalCourses: courses.length,
        published: byStatus[CourseStatusEnum.published],
        pending: byStatus[CourseStatusEnum.pending],
        draft: byStatus[CourseStatusEnum.draft],
        rejected: byStatus[CourseStatusEnum.rejected],
        archived: byStatus[CourseStatusEnum.archived],
        totalStudents: totals.students,
        totalEnrollments: totals.enrollments,
        totalLessons: courses.reduce((sum, c) => sum + c.lessons, 0),
      },
      courses: courses.map((c) => ({
        id: c.id,
        title: c.title,
        slug: c.slug,
        status: c.status,
        price: toNumber(c.price),
        thumbnailUrl: c.thumbnailUrl,
        teacherId: c.teacherId,
        teacherName: c.teacherName,
        isOwner: c.teacherId === user.userId,
        updatedAt: c.updatedAt,
        sections: c.sections,
        lessons: c.lessons,
        enrollments: c.enrollments,
        reviewCount: c.reviewCount,
        reviewAverage: round1(toNumber(c.reviewAverage)),
        // mirrors the publish gate: can this course be submitted right now?
        publishReady: c.lessons > 0,
      })),
      analytics: {
        enrollmentTrend: zeroFill(trendDates, enrollmentTrend),
        revenueTrend: zeroFill(trendDates, revenueTrend),
        topCourses: topCourses.map((c) => ({
          id: c.id,
          title: c.title,
          enrollments: c.enrollments,
          // average lesson completion across this course's active enrollments
          percent:
            c.totalLessons === 0 || c.enrollments === 0
              ? 0
              : Math.round((c.completed / (c.totalLessons * c.enrollments)) * 100),
          rating: round1(toNumber(c.rating)),
          revenue: toNumber(c.revenue),
        })),
        completionRate: percentOf(completionCounts.complete, completionCounts.total),
        averageRating: round1(toNumber(averageRatingRow.averageRating)),
        passRate: percentOf(passCounts.passed, passCounts.total),
        activeStudents7d: activeStudents,
      },
      quizAnalytics: {
        quizzes: quizStats.map((q) => ({
          quizId: q.quizId,
          title: q.title,
          passScore: q.passScore,
          courseId: q.courseId,
          attempts: q.attempts,
          passed: q.passed,
          students: q.students,
          averageScore: q.averageScore,
          passRate: q.attempts === 0 ? 0 : Math.round((q.passed / q.attempts) * 100),
        })),
        weakestQuestions: weakestQuestions.map((w) => ({
          questionId: w.questionId,
          questionText: w.questionText,
          quizTitle: w.quizTitle,
          courseId: w.courseId,
          answers: w.answers,
          wrong: w.wrong,
          wrongRate: Math.round((w.wrong / w.answers) * 100),
        })),
      },
      recentEnrollments: recentEnrollments.map((e) => ({
        id: e.id,
        courseId: e.courseId,
        courseTitle: e.courseTitle,
        userName: e.userName,
        email: e.email,
        enrolledAt: e.enrolledAt,
      })),
    };
  }

  // ---------- Admin ----------

  // Route-gated to admins; no per-row scoping needed, but revenue only counts
  // money actually captured (paid), never pending/failed/refunded.
  public async getAdminDashboard(range: AdminRange = "30d") {
    const { labels, since, labelFormat } = buildRangeBuckets(range);

    const [
      totals,
      statusCounts,
      orderStats,
      growth,
      reviewQueue,
      latestOrders,
      latestUsers,
      emptyCourses,
      orphanPaid,
      signupSeries,
      enrollmentSeries,
      revenueSeries,
      completionCounts,
      activeUsers,
      averageRatingRow,
      topCourses,
      topInstructors,
      feedUsers,
      feedOrders,
      feedCourses,
      feedReviews,
      feedEnrollments,
      pendingApplications,
    ] = await Promise.all([
      this.dashboardRepository.getPlatformTotals(),
      this.dashboardRepository.getCourseStatusCounts(),
      this.dashboardRepository.getOrderStats(),
      this.dashboardRepository.getGrowth(),
      this.dashboardRepository.getReviewQueue(),
      this.dashboardRepository.getLatestOrders(QUEUE_LIMIT),
      this.dashboardRepository.getLatestUsers(QUEUE_LIMIT),
      this.dashboardRepository.getEmptyContentCourses(),
      this.dashboardRepository.countPaidOrdersWithoutEnrollment(),
      this.dashboardRepository.getSignupTrend(since, labelFormat),
      this.dashboardRepository.getEnrollmentTrend(since, labelFormat),
      this.dashboardRepository.getRevenueBuckets(since, labelFormat),
      this.dashboardRepository.getCompletionCounts(),
      this.dashboardRepository.getActiveUserCount(daysAgo(ACTIVE_WINDOW_DAYS)),
      this.dashboardRepository.getAverageRating(),
      this.dashboardRepository.getTopCourses(5),
      this.dashboardRepository.getTopInstructors(5),
      this.dashboardRepository.getLatestUsers(ACTIVITY_FEED_LIMIT),
      this.dashboardRepository.getActivityOrders(ACTIVITY_FEED_LIMIT),
      this.dashboardRepository.getRecentPublishedCourses(ACTIVITY_FEED_LIMIT),
      this.dashboardRepository.getRecentActivityReviews(ACTIVITY_FEED_LIMIT),
      this.dashboardRepository.getRecentEnrollmentEvents(ACTIVITY_FEED_LIMIT),
      this.applicationRepository.countPending(),
    ]);

    const coursesByStatus: Record<string, number> = {
      [CourseStatusEnum.draft]: 0,
      [CourseStatusEnum.pending]: 0,
      [CourseStatusEnum.published]: 0,
      [CourseStatusEnum.rejected]: 0,
      [CourseStatusEnum.archived]: 0,
    };
    for (const row of statusCounts) coursesByStatus[row.status] = row.count;

    const ordersByStatus: Record<string, { count: number; amount: number }> = {};
    for (const status of Object.values(OrderStatusEnum)) ordersByStatus[status] = { count: 0, amount: 0 };
    for (const row of orderStats) {
      ordersByStatus[row.status] = { count: row.count, amount: toNumber(row.amount) };
    }

    const refunded = ordersByStatus[OrderStatusEnum.refunded];
    const paid = ordersByStatus[OrderStatusEnum.paid];
    const pendingCount = ordersByStatus[OrderStatusEnum.pending].count;

    const revenueByDate = new Map(revenueSeries.map((r) => [r.date, r]));

    // Merged event feed: each source contributed its own newest rows, so the
    // global top-12 can be assembled in memory without another round trip.
    const activityFeed = [
      ...feedUsers.map((u) => ({
        id: `signup-${u.id}`,
        kind: "signup",
        title: "New registration",
        detail: `${u.name} · ${u.email}`,
        at: u.createdAt.toISOString(),
        href: "/admin/users",
      })),
      ...feedOrders
        .filter((o) => o.status === OrderStatusEnum.paid)
        .map((o) => ({
          id: `order-${o.id}`,
          kind: "order",
          title: "Payment received",
          detail: `${o.userName} · ${o.courseTitle} · ${toNumber(o.amount)}`,
          at: o.eventAt.toISOString(),
          href: "/admin/orders",
        })),
      ...feedOrders
        .filter((o) => o.status === OrderStatusEnum.refunded)
        .map((o) => ({
          id: `refund-${o.id}`,
          kind: "refund",
          title: "Refund processed",
          detail: `${o.userName} · ${o.courseTitle} · ${toNumber(o.amount)}`,
          at: o.eventAt.toISOString(),
          href: "/admin/orders",
        })),
      ...feedCourses.map((c) => ({
        id: `course-${c.id}`,
        kind: "course",
        title: "Course published",
        detail: c.title,
        at: c.updatedAt.toISOString(),
        href: "/dashboard",
      })),
      ...feedReviews.map((r) => ({
        id: `review-${r.id}`,
        kind: "review",
        title: "Review submitted",
        detail: `${r.courseTitle} · ${r.rating}`,
        at: r.createdAt.toISOString(),
        href: `/courses/${r.courseSlug}`,
      })),
      ...feedEnrollments.map((e) => ({
        id: `enrollment-${e.id}`,
        kind: "enrollment",
        title: "New enrollment",
        detail: `${e.userName} · ${e.courseTitle}`,
        at: e.enrolledAt.toISOString(),
        href: "/dashboard",
      })),
    ]
      .sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id))
      .slice(0, ACTIVITY_FEED_LIMIT);

    // Zero-count operations are still returned: the UI renders "clear" rows
    // rather than silently hiding a check the operator expects to see.
    const pendingOperations = [
      {
        key: "review-queue",
        label: "Courses awaiting approval",
        count: coursesByStatus[CourseStatusEnum.pending],
        href: "#review-queue",
        severity: "attention",
      },
      {
        key: "instructor-applications",
        label: "Instructor applications",
        count: pendingApplications,
        href: "/admin/applications",
        severity: "attention",
      },
      {
        key: "pending-payments",
        label: "Orders awaiting payment",
        count: pendingCount,
        href: "/admin/orders",
        severity: "attention",
      },
      {
        key: "orphaned-payments",
        label: "Paid orders without enrollment",
        count: orphanPaid,
        href: "#system-health",
        severity: "critical",
      },
      {
        key: "empty-content",
        label: "Courses without lessons",
        count: emptyCourses.length,
        href: "#system-health",
        severity: "critical",
      },
      {
        key: "banned-users",
        label: "Banned accounts",
        count: totals.banned,
        href: "/admin/users",
        severity: "info",
      },
    ];

    const systemHealth = [
      {
        key: "database",
        label: "Database",
        status: "operational",
        detail: "All queries responding",
      },
      {
        key: "payments",
        label: "Payments",
        status: orphanPaid > 0 ? "critical" : "operational",
        detail:
          orphanPaid > 0
            ? `${orphanPaid} paid orders without enrollment`
            : "Orders and enrollments consistent",
      },
      {
        key: "course-quality",
        label: "Course quality",
        status: emptyCourses.length > 0 ? "critical" : "operational",
        detail:
          emptyCourses.length > 0
            ? `${emptyCourses.length} courses without lessons`
            : "All courses have content",
      },
      {
        key: "review-queue",
        label: "Review queue",
        status: coursesByStatus[CourseStatusEnum.pending] > 0 ? "attention" : "operational",
        detail:
          coursesByStatus[CourseStatusEnum.pending] > 0
            ? `${coursesByStatus[CourseStatusEnum.pending]} courses awaiting approval`
            : "Review queue clear",
      },
      {
        key: "pending-payments",
        label: "Pending payments",
        status: pendingCount > 0 ? "attention" : "operational",
        detail: pendingCount > 0 ? `${pendingCount} orders awaiting payment` : "No pending payments",
      },
      {
        key: "moderation",
        label: "Moderation",
        status: totals.banned > 0 ? "attention" : "operational",
        detail: totals.banned > 0 ? `${totals.banned} banned accounts` : "No banned accounts",
      },
    ];

    return {
      range,
      totals: {
        users: totals.users,
        students: totals.students,
        teachers: totals.teachers,
        admins: totals.admins,
        bannedUsers: totals.banned,
        enrollments: totals.enrollments,
        reviews: totals.reviews,
        courses: Object.values(coursesByStatus).reduce((sum, n) => sum + n, 0),
        coursesByStatus,
      },
      revenue: {
        // captured money; refunds are tracked separately so net stays honest
        paid: paid.amount,
        refunded: refunded.amount,
        net: round1(paid.amount - refunded.amount),
        pending: ordersByStatus[OrderStatusEnum.pending].amount,
      },
      ordersByStatus,
      growth,
      analytics: {
        signups: zeroFill(labels, signupSeries),
        enrollments: zeroFill(labels, enrollmentSeries),
        revenue: labels.map((date) => {
          const row = revenueByDate.get(date);
          const gross = toNumber(row?.gross);
          const refundedAmount = toNumber(row?.refunded);
          return { date, gross, refunded: refundedAmount, net: gross - refundedAmount };
        }),
        completionRate: percentOf(completionCounts.complete, completionCounts.total),
        activeUsers7d: activeUsers,
        averageRating: round1(toNumber(averageRatingRow.averageRating)),
        topCourses: topCourses.map((c) => ({
          id: c.id,
          title: c.title,
          enrollments: c.enrollments,
          rating: round1(toNumber(c.rating)),
          revenue: toNumber(c.revenue),
        })),
        topInstructors: topInstructors.map((t) => ({
          name: t.name,
          courses: t.courses,
          enrollments: t.enrollments,
          revenue: toNumber(t.revenue),
        })),
      },
      pendingOperations,
      activityFeed,
      systemHealth,
      reviewQueue: reviewQueue.map((c) => ({
        id: c.id,
        title: c.title,
        slug: c.slug,
        price: toNumber(c.price),
        teacherName: c.teacherName,
        sections: c.sections,
        lessons: c.lessons,
        updatedAt: c.updatedAt,
        // same gate the submit endpoint enforces — flag only, never blocks here
        publishReady: c.lessons > 0,
      })),
      latestOrders: latestOrders.map((o) => ({
        id: o.id,
        amount: toNumber(o.amount),
        status: o.status,
        createdAt: o.createdAt,
        userName: o.userName,
        email: o.email,
        courseTitle: o.courseTitle,
        courseSlug: o.courseSlug,
      })),
      latestUsers: latestUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        isBanned: u.isBanned,
        createdAt: u.createdAt,
      })),
      riskFlags: {
        emptyContentCourses: emptyCourses.map((c) => ({ id: c.id, title: c.title, status: c.status })),
        paidOrdersWithoutEnrollment: orphanPaid,
      },
    };
  }
}


