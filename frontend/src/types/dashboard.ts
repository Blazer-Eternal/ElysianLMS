/** Exact mirrors of GET /api/dashboard/{student,teacher,admin} payloads. */

// ---------- Student ----------

export interface StudentCourseSummary {
  id: number;
  title: string;
  slug: string;
  thumbnailUrl: string | null;
  price: number;
  status: string;
  enrolledAt: string;
  totalLessons: number;
  completedLessons: number;
  percent: number;
}

export interface ContinueLearning {
  courseId: number;
  courseTitle: string;
  sectionId: number;
  sectionTitle: string;
  lessonId: number;
  lessonTitle: string;
  percent: number;
  completedLessons: number;
  totalLessons: number;
  courseThumbnailUrl: string | null;
  lastActivityAt: string | null;
}

/**
 * One tracked study event (a completed lesson or a submitted quiz attempt).
 * Time-based metrics (study hours, streak, daily buckets) are derived from
 * these on the client so streaks land in the student's own timezone.
 */
export interface StudyEvent {
  at: string;
  kind: "lesson" | "quiz";
  minutes: number;
}

export interface StudentOverview {
  enrolledCourses: number;
  completedCourses: number;
  inProgressCourses: number;
  averageProgress: number;
  lessonsCompleted: number;
  quizzesAttempted: number;
  quizzesPassed: number;
  averageQuizScore: number;
  certificatesEarned: number;
  pendingQuizzes: number;
}

export interface UpcomingActivity {
  id: string;
  kind: "quiz" | "order" | "review" | "course" | "notification";
  title: string;
  context: string;
  action: "Start" | "View" | "Submit" | "Resume";
  href: string;
  meta: string;
  dueAt: string | null;
}

export interface RecentAchievement {
  kind: "certificate" | "course" | "quiz";
  title: string;
  detail: string;
  date: string;
  href: string;
}

export interface RecommendedCourse {
  id: number;
  title: string;
  slug: string;
  thumbnailUrl: string | null;
  price: number;
  category: string;
  rating: number;
  lessons: number;
  reason: string;
}

export interface SubjectProgress {
  category: string;
  courses: number;
  percent: number;
}

export interface PendingOrder {
  id: number;
  amount: number;
  status: string;
  createdAt: string;
  course: { id: number; title: string; slug: string };
}

export interface RecentAttempt {
  id: number;
  score: number;
  passed: boolean;
  submittedAt: string;
  quizId: number;
  quizTitle: string;
  courseId: number;
  courseTitle: string;
}

export interface UnreviewedCourse {
  id: number;
  title: string;
  slug: string;
  thumbnailUrl: string | null;
}

export interface StudentDashboard {
  summary: {
    enrolled: number;
    completed: number;
    inProgress: number;
    averageProgress: number;
  };
  overview: StudentOverview;
  courses: StudentCourseSummary[];
  continueLearning: ContinueLearning | null;
  studyEvents: StudyEvent[];
  upcomingActivities: UpcomingActivity[];
  recentAchievements: RecentAchievement[];
  recommendedCourses: RecommendedCourse[];
  subjectProgress: SubjectProgress[];
  pendingOrder: PendingOrder | null;
  quizSummary: { totalAttempts: number; passedAttempts: number; averageScore: number };
  recentAttempts: RecentAttempt[];
  unreviewedCourses: UnreviewedCourse[];
}

// ---------- Teacher ----------

export interface TeacherCourse {
  id: number;
  title: string;
  slug: string;
  status: string;
  price: number;
  thumbnailUrl: string | null;
  teacherId: number;
  teacherName: string;
  isOwner: boolean;
  updatedAt: string;
  sections: number;
  lessons: number;
  enrollments: number;
  reviewCount: number;
  reviewAverage: number;
  publishReady: boolean;
}

export interface QuizStat {
  quizId: number;
  title: string;
  passScore: number;
  courseId: number;
  attempts: number;
  passed: number;
  students: number;
  averageScore: number;
  passRate: number;
}

export interface WeakestQuestion {
  questionId: number;
  questionText: string;
  quizTitle: string;
  courseId: number;
  answers: number;
  wrong: number;
  wrongRate: number;
}

export interface RecentEnrollment {
  id: number;
  courseId: number;
  courseTitle: string;
  userName: string;
  email: string;
  enrolledAt: string;
}

export interface TrendPoint {
  date: string;
  value: number;
}

export interface TeacherAnalytics {
  enrollmentTrend: TrendPoint[];
  revenueTrend: TrendPoint[];
  topCourses: Array<{
    id: number;
    title: string;
    enrollments: number;
    percent: number;
    rating: number;
    revenue: number;
  }>;
  completionRate: number;
  averageRating: number;
  passRate: number;
  activeStudents7d: number;
}

export interface TeacherDashboard {
  summary: {
    totalCourses: number;
    published: number;
    pending: number;
    draft: number;
    rejected: number;
    archived: number;
    totalStudents: number;
    totalEnrollments: number;
    totalLessons: number;
  };
  courses: TeacherCourse[];
  analytics: TeacherAnalytics;
  quizAnalytics: {
    quizzes: QuizStat[];
    weakestQuestions: WeakestQuestion[];
  };
  recentEnrollments: RecentEnrollment[];
}

// ---------- Admin ----------

export interface AdminOrderStatusBucket {
  count: number;
  amount: number;
}

export interface ReviewQueueCourse {
  id: number;
  title: string;
  slug: string;
  price: number;
  teacherName: string;
  sections: number;
  lessons: number;
  updatedAt: string;
  publishReady: boolean;
}

export interface AdminOrderRow {
  id: number;
  amount: number;
  status: string;
  createdAt: string;
  userName: string;
  email: string;
  courseTitle: string;
  courseSlug: string;
}

export interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  role: string;
  isBanned: boolean;
  createdAt: string;
}

export type AdminRange = "7d" | "30d" | "90d" | "12m";

export interface AdminDatePoint {
  date: string;
  value: number;
}

export interface AdminRevenuePoint {
  date: string;
  gross: number;
  refunded: number;
  net: number;
}

export interface PendingOperation {
  key: string;
  label: string;
  count: number;
  href: string;
  severity: "info" | "attention" | "critical";
}

export interface ActivityFeedItem {
  id: string;
  kind: "signup" | "order" | "course" | "review" | "refund" | "enrollment";
  title: string;
  detail: string;
  at: string;
  href: string;
}

export interface SystemHealthItem {
  key: string;
  label: string;
  status: "operational" | "attention" | "critical";
  detail: string;
}

export interface AdminDashboard {
  range: AdminRange;
  totals: {
    users: number;
    students: number;
    teachers: number;
    admins: number;
    bannedUsers: number;
    enrollments: number;
    reviews: number;
    courses: number;
    coursesByStatus: Record<string, number>;
  };
  revenue: { paid: number; refunded: number; net: number; pending: number };
  ordersByStatus: Record<string, AdminOrderStatusBucket>;
  growth: { signups7d: number; enrollments7d: number };
  analytics: {
    signups: AdminDatePoint[];
    enrollments: AdminDatePoint[];
    revenue: AdminRevenuePoint[];
    completionRate: number;
    activeUsers7d: number;
    averageRating: number;
    topCourses: Array<{
      id: number;
      title: string;
      enrollments: number;
      rating: number;
      revenue: number;
    }>;
    topInstructors: Array<{
      name: string;
      courses: number;
      enrollments: number;
      revenue: number;
    }>;
  };
  pendingOperations: PendingOperation[];
  activityFeed: ActivityFeedItem[];
  systemHealth: SystemHealthItem[];
  reviewQueue: ReviewQueueCourse[];
  latestOrders: AdminOrderRow[];
  latestUsers: AdminUserRow[];
  riskFlags: {
    emptyContentCourses: Array<{ id: number; title: string; status: string }>;
    paidOrdersWithoutEnrollment: number;
  };
}
