import { QueryTypes } from "sequelize";
import { Database } from "../config";
import { CourseStatusEnum } from "../enums/courseStatusEnum";
import { OrderStatusEnum } from "../enums/orderStatusEnum";
import { RoleEnum } from "../enums/roleEnum";

// Dashboard reads are aggregates across several tables; SQL keeps them to a
// handful of round trips instead of N+1 loops. Every value travels through
// named replacements — identifiers in these strings are always static.
// Counters are cast ::int (pg returns bigint as string); money/averages come
// back as numeric strings and are converted in the service layer.

export interface StudentCourseRow {
  id: number;
  title: string;
  slug: string;
  thumbnailUrl: string | null;
  price: string;
  status: CourseStatusEnum;
  enrolledAt: Date;
  totalLessons: number;
  completedLessons: number;
}

export interface CourseOutlineRow {
  courseId: number;
  sectionId: number;
  sectionTitle: string;
  lessonId: number;
  lessonTitle: string;
}

export interface PendingOrderRow {
  id: number;
  amount: string;
  status: OrderStatusEnum;
  createdAt: Date;
  courseId: number;
  courseTitle: string;
  courseSlug: string;
}

export interface RecentAttemptRow {
  id: number;
  score: number;
  passed: boolean;
  submittedAt: Date;
  quizId: number;
  quizTitle: string;
  courseId: number;
  courseTitle: string;
}

export interface QuizSummaryRow {
  total: number;
  passed: number;
  averageScore: number;
}

export interface UnreviewedCourseRow {
  id: number;
  title: string;
  slug: string;
  thumbnailUrl: string | null;
}

export interface ManagedCourseRow {
  id: number;
  title: string;
  slug: string;
  status: CourseStatusEnum;
  price: string;
  thumbnailUrl: string | null;
  teacherId: number;
  teacherName: string;
  updatedAt: Date;
  sections: number;
  lessons: number;
  enrollments: number;
  reviewCount: number;
  reviewAverage: number;
}

export interface StatusCountRow {
  status: CourseStatusEnum;
  count: number;
}

export interface EnrollmentTotalsRow {
  students: number;
  enrollments: number;
}

export interface QuizStatRow {
  quizId: number;
  title: string;
  passScore: number;
  courseId: number;
  attempts: number;
  passed: number;
  students: number;
  averageScore: number;
}

export interface WeakQuestionRow {
  questionId: number;
  questionText: string;
  quizTitle: string;
  courseId: number;
  answers: number;
  wrong: number;
}

export interface RecentEnrollmentRow {
  id: number;
  courseId: number;
  enrolledAt: Date;
  userName: string;
  email: string;
  courseTitle: string;
}

export interface PlatformTotalsRow {
  users: number;
  students: number;
  teachers: number;
  admins: number;
  banned: number;
  enrollments: number;
  reviews: number;
}

export interface OrderStatRow {
  status: OrderStatusEnum;
  count: number;
  amount: string;
}

export interface GrowthRow {
  signups7d: number;
  enrollments7d: number;
}

export interface ReviewQueueRow {
  id: number;
  title: string;
  slug: string;
  price: string;
  updatedAt: Date;
  teacherName: string;
  sections: number;
  lessons: number;
}

export interface LatestOrderRow {
  id: number;
  amount: string;
  status: OrderStatusEnum;
  createdAt: Date;
  userName: string;
  email: string;
  courseTitle: string;
  courseSlug: string;
}

export interface LatestUserRow {
  id: number;
  name: string;
  email: string;
  role: RoleEnum;
  isBanned: boolean;
  createdAt: Date;
}

export interface EmptyCourseRow {
  id: number;
  title: string;
  status: CourseStatusEnum;
}

// ---- analytics additions (student) ----

export interface StudyEventRow {
  at: Date;
  kind: "lesson" | "quiz";
  minutes: number;
}

export interface ContinueMetaRow {
  courseThumbnailUrl: string | null;
  totalLessons: number;
  completedLessons: number;
  lastActivityAt: Date | null;
}

export interface CertificateRow {
  code: string;
  issuedAt: Date;
  courseTitle: string;
}

export interface CompletedCourseDateRow {
  courseId: number;
  completedAt: Date;
}

export interface PassedAttemptRow {
  score: number;
  submittedAt: Date;
  quizId: number;
  quizTitle: string;
  courseId: number;
}

export interface UnattemptedQuizRow {
  quizId: number;
  quizTitle: string;
  passScore: number;
  courseId: number;
  courseTitle: string;
}

export interface RecommendedCourseRow {
  id: number;
  title: string;
  slug: string;
  thumbnailUrl: string | null;
  price: string;
  category: string | null;
  rating: string;
  lessons: number;
  categoryOverlap: number;
  enrollments: number;
}

export interface SubjectProgressRow {
  category: string;
  courses: number;
  percent: number;
}

// ---- analytics additions (teacher/admin) ----

export interface SeriesRow {
  date: string;
  value: string | number;
}

export interface TopCourseRow {
  id: number;
  title: string;
  enrollments: number;
  totalLessons: number;
  completed: number;
  rating: string;
  revenue: string;
}

export interface CompletionCountsRow {
  total: number;
  complete: number;
}

export interface PassCountsRow {
  total: number;
  passed: number;
}

export interface AverageRatingRow {
  averageRating: string;
}

export interface ActiveUserCountRow {
  count: number;
}

export interface TopInstructorRow {
  name: string;
  courses: number;
  enrollments: number;
  revenue: string;
}

export interface RevenueBucketRow {
  date: string;
  gross: string;
  refunded: string;
}

export interface ActivityOrderRow {
  id: number;
  amount: string;
  status: OrderStatusEnum;
  eventAt: Date;
  userName: string;
  courseTitle: string;
}

export interface PublishedCourseRow {
  id: number;
  title: string;
  updatedAt: Date;
}

export interface ActivityReviewRow {
  id: number;
  rating: number;
  createdAt: Date;
  courseTitle: string;
  courseSlug: string;
}

export interface ActivityEnrollmentRow {
  id: number;
  userName: string;
  courseTitle: string;
  enrolledAt: Date;
}

export class DashboardRepository {
  // ---------- Student ----------

  // A refunded order revokes the enrollment it paid for (see orderServices),
  // so an enrollment row is only "active" while its order still stands — or
  // when it carries no order at all (free/comp access by design). The enum
  // has no cancelled state: pending/failed orders never create enrollments
  // (only paid does), so refunded is the single stale state to exclude.
  public async getStudentCourses(userId: number): Promise<StudentCourseRow[]> {
    return Database.sequelize.query<StudentCourseRow>(
      `
      SELECT
        c.id,
        c.title,
        c.slug,
        c.thumbnail_url AS "thumbnailUrl",
        c.price,
        c.status,
        e.enrolled_at AS "enrolledAt",
        COALESCE(t."totalLessons", 0) AS "totalLessons",
        COALESCE(t."completedLessons", 0) AS "completedLessons"
      FROM enrollments e
      JOIN courses c ON c.id = e.course_id
      LEFT JOIN orders o ON o.id = e.order_id
      LEFT JOIN (
        SELECT
          s.course_id,
          count(l.id)::int AS "totalLessons",
          count(p.id)::int AS "completedLessons"
        FROM sections s
        JOIN lessons l ON l.section_id = s.id
        LEFT JOIN progress p ON p.lesson_id = l.id AND p.user_id = :userId
        GROUP BY s.course_id
      ) t ON t.course_id = e.course_id
      WHERE e.user_id = :userId
        AND (e.order_id IS NULL OR o.status <> :refunded)
      ORDER BY e.enrolled_at DESC
      `,
      { replacements: { userId, refunded: OrderStatusEnum.refunded }, type: QueryTypes.SELECT }
    );
  }

  // Ordered outline of the candidate courses for the "continue learning" pick.
  // Grouping by courseId in the service preserves enrollment recency.
  public async getCourseOutline(courseIds: number[]): Promise<CourseOutlineRow[]> {
    if (courseIds.length === 0) return [];
    return Database.sequelize.query<CourseOutlineRow>(
      `
      SELECT
        s.course_id AS "courseId",
        s.id AS "sectionId",
        s.title AS "sectionTitle",
        l.id AS "lessonId",
        l.title AS "lessonTitle"
      FROM sections s
      JOIN lessons l ON l.section_id = s.id
      WHERE s.course_id IN (:courseIds)
      ORDER BY s.course_id, s.order_index, l.order_index
      `,
      { replacements: { courseIds }, type: QueryTypes.SELECT }
    );
  }

  public async getLatestPendingOrder(userId: number): Promise<PendingOrderRow | null> {
    const rows = await Database.sequelize.query<PendingOrderRow>(
      `
      SELECT
        o.id,
        o.amount,
        o.status,
        o.created_at AS "createdAt",
        c.id AS "courseId",
        c.title AS "courseTitle",
        c.slug AS "courseSlug"
      FROM orders o
      JOIN courses c ON c.id = o.course_id
      WHERE o.user_id = :userId AND o.status = :status
      ORDER BY o.created_at DESC
      LIMIT 1
      `,
      { replacements: { userId, status: OrderStatusEnum.pending }, type: QueryTypes.SELECT }
    );
    return rows[0] ?? null;
  }

  public async getRecentAttempts(userId: number, limit: number): Promise<RecentAttemptRow[]> {
    return Database.sequelize.query<RecentAttemptRow>(
      `
      SELECT
        qa.id,
        qa.score,
        qa.passed,
        qa.submitted_at AS "submittedAt",
        qz.id AS "quizId",
        qz.title AS "quizTitle",
        c.id AS "courseId",
        c.title AS "courseTitle"
      FROM quiz_attempts qa
      JOIN quizzes qz ON qz.id = qa.quiz_id
      JOIN lessons l ON l.id = qz.lesson_id
      JOIN sections s ON s.id = l.section_id
      JOIN courses c ON c.id = s.course_id
      WHERE qa.user_id = :userId
      ORDER BY qa.submitted_at DESC
      LIMIT :limit
      `,
      { replacements: { userId, limit }, type: QueryTypes.SELECT }
    );
  }

  public async getQuizSummary(userId: number): Promise<QuizSummaryRow> {
    const rows = await Database.sequelize.query<QuizSummaryRow>(
      `
      SELECT
        count(*)::int AS total,
        (count(*) FILTER (WHERE passed))::int AS passed,
        COALESCE(round(avg(score)), 0)::int AS "averageScore"
      FROM quiz_attempts
      WHERE user_id = :userId
      `,
      { replacements: { userId }, type: QueryTypes.SELECT }
    );
    return rows[0];
  }

  public async getUnreviewedCourses(userId: number, limit: number): Promise<UnreviewedCourseRow[]> {
    return Database.sequelize.query<UnreviewedCourseRow>(
      `
      SELECT c.id, c.title, c.slug, c.thumbnail_url AS "thumbnailUrl"
      FROM enrollments e
      JOIN courses c ON c.id = e.course_id
      LEFT JOIN reviews r ON r.user_id = e.user_id AND r.course_id = e.course_id
      WHERE e.user_id = :userId AND r.id IS NULL
      ORDER BY e.enrolled_at DESC
      LIMIT :limit
      `,
      { replacements: { userId, limit }, type: QueryTypes.SELECT }
    );
  }

  // One row per tracked study event in the window. Newest-first in SQL so the
  // hard cap keeps the most recent activity when a student exceeds it; the
  // service re-sorts ascending for the client contract.
  public async getStudyEvents(userId: number, since: Date, limit: number): Promise<StudyEventRow[]> {
    return Database.sequelize.query<StudyEventRow>(
      `
      SELECT p.completed_at AS "at", 'lesson'::text AS kind, 15 AS minutes
      FROM progress p
      WHERE p.user_id = :userId AND p.completed_at >= :since
      UNION ALL
      SELECT qa.submitted_at AS "at", 'quiz'::text AS kind, 6 AS minutes
      FROM quiz_attempts qa
      WHERE qa.user_id = :userId AND qa.submitted_at >= :since
      ORDER BY "at" DESC
      LIMIT :limit
      `,
      { replacements: { userId, since, limit }, type: QueryTypes.SELECT }
    );
  }

  public async countCertificates(userId: number): Promise<number> {
    const rows = await Database.sequelize.query<{ count: number }>(
      `SELECT count(*)::int AS count FROM certificates WHERE user_id = :userId`,
      { replacements: { userId }, type: QueryTypes.SELECT }
    );
    return rows[0].count;
  }

  // Quizzes on lessons of the student's in-progress courses that were never
  // attempted — the "still to do" backlog behind the overview counter.
  public async countPendingQuizzes(userId: number, courseIds: number[]): Promise<number> {
    if (courseIds.length === 0) return 0;
    const rows = await Database.sequelize.query<{ count: number }>(
      `
      SELECT count(DISTINCT qz.id)::int AS count
      FROM quizzes qz
      JOIN lessons l ON l.id = qz.lesson_id
      JOIN sections s ON s.id = l.section_id
      WHERE s.course_id IN (:courseIds)
        AND NOT EXISTS (
          SELECT 1 FROM quiz_attempts qa
          WHERE qa.quiz_id = qz.id AND qa.user_id = :userId
        )
      `,
      { replacements: { userId, courseIds }, type: QueryTypes.SELECT }
    );
    return rows[0].count;
  }

  // Lesson totals + most recent completion for the resume course. The course
  // is already known from the outline, so one grouped row replaces per-lesson
  // lookups when the "continue learning" card renders.
  public async getContinueMeta(userId: number, courseId: number): Promise<ContinueMetaRow | null> {
    const rows = await Database.sequelize.query<ContinueMetaRow>(
      `
      SELECT
        c.thumbnail_url AS "courseThumbnailUrl",
        count(l.id)::int AS "totalLessons",
        count(p.id)::int AS "completedLessons",
        max(p.completed_at) AS "lastActivityAt"
      FROM courses c
      JOIN sections s ON s.course_id = c.id
      JOIN lessons l ON l.section_id = s.id
      LEFT JOIN progress p ON p.lesson_id = l.id AND p.user_id = :userId
      WHERE c.id = :courseId
      GROUP BY c.id, c.thumbnail_url
      `,
      { replacements: { userId, courseId }, type: QueryTypes.SELECT }
    );
    return rows[0] ?? null;
  }

  // Date each course was actually finished (last lesson completion), so the
  // achievement feed can order "course finished" entries by real completion
  // rather than enrollment time. Only courses with progress can be completed,
  // so missing rows simply never get queried here.
  public async getCompletedCourseDates(userId: number): Promise<CompletedCourseDateRow[]> {
    return Database.sequelize.query<CompletedCourseDateRow>(
      `
      SELECT e.course_id AS "courseId", max(p.completed_at) AS "completedAt"
      FROM enrollments e
      LEFT JOIN orders o ON o.id = e.order_id
      JOIN sections s ON s.course_id = e.course_id
      JOIN lessons l ON l.section_id = s.id
      JOIN progress p ON p.lesson_id = l.id AND p.user_id = e.user_id
      WHERE e.user_id = :userId
        AND (e.order_id IS NULL OR o.status <> :refunded)
      GROUP BY e.course_id
      `,
      { replacements: { userId, refunded: OrderStatusEnum.refunded }, type: QueryTypes.SELECT }
    );
  }

  public async getPassedAttempts(userId: number, since: Date, limit: number): Promise<PassedAttemptRow[]> {
    return Database.sequelize.query<PassedAttemptRow>(
      `
      SELECT
        qa.score,
        qa.submitted_at AS "submittedAt",
        qz.id AS "quizId",
        qz.title AS "quizTitle",
        c.id AS "courseId"
      FROM quiz_attempts qa
      JOIN quizzes qz ON qz.id = qa.quiz_id
      JOIN lessons l ON l.id = qz.lesson_id
      JOIN sections s ON s.id = l.section_id
      JOIN courses c ON c.id = s.course_id
      WHERE qa.user_id = :userId AND qa.passed AND qa.submitted_at >= :since
      ORDER BY qa.submitted_at DESC
      LIMIT :limit
      `,
      { replacements: { userId, since, limit }, type: QueryTypes.SELECT }
    );
  }

  public async getCertificates(userId: number, limit: number): Promise<CertificateRow[]> {
    return Database.sequelize.query<CertificateRow>(
      `
      SELECT ct.code, ct.issued_at AS "issuedAt", c.title AS "courseTitle"
      FROM certificates ct
      JOIN courses c ON c.id = ct.course_id
      WHERE ct.user_id = :userId
      ORDER BY ct.issued_at DESC
      LIMIT :limit
      `,
      { replacements: { userId, limit }, type: QueryTypes.SELECT }
    );
  }

  public async getUnattemptedQuizzes(userId: number, courseIds: number[], limit: number): Promise<UnattemptedQuizRow[]> {
    if (courseIds.length === 0) return [];
    return Database.sequelize.query<UnattemptedQuizRow>(
      `
      SELECT
        qz.id AS "quizId",
        qz.title AS "quizTitle",
        qz.pass_score AS "passScore",
        c.id AS "courseId",
        c.title AS "courseTitle"
      FROM quizzes qz
      JOIN lessons l ON l.id = qz.lesson_id
      JOIN sections s ON s.id = l.section_id
      JOIN courses c ON c.id = s.course_id
      WHERE c.id IN (:courseIds)
        AND NOT EXISTS (
          SELECT 1 FROM quiz_attempts qa
          WHERE qa.quiz_id = qz.id AND qa.user_id = :userId
        )
      ORDER BY c.id, qz.id
      LIMIT :limit
      `,
      { replacements: { userId, courseIds, limit }, type: QueryTypes.SELECT }
    );
  }

  // Candidates the student has not (actively) enrolled in, pre-ranked in SQL:
  // category overlap first (why the recommendation exists), total enrollment
  // count as the cold-start fallback. Correlated subqueries keep one row per
  // course — a join across reviews/lessons would fan out and skew the average.
  public async getRecommendedCourses(userId: number, limit: number): Promise<RecommendedCourseRow[]> {
    return Database.sequelize.query<RecommendedCourseRow>(
      `
      SELECT
        c.id,
        c.title,
        c.slug,
        c.thumbnail_url AS "thumbnailUrl",
        c.price,
        cat.name AS "category",
        COALESCE((SELECT round(avg(r.rating), 1) FROM reviews r WHERE r.course_id = c.id), 0) AS "rating",
        (
          SELECT count(*) FROM sections s
          JOIN lessons l ON l.section_id = s.id
          WHERE s.course_id = c.id
        )::int AS lessons,
        (
          SELECT count(*)
          FROM enrollments e2
          JOIN courses c2 ON c2.id = e2.course_id
          LEFT JOIN orders o2 ON o2.id = e2.order_id
          WHERE e2.user_id = :userId
            AND c2.category_id = c.category_id
            AND (e2.order_id IS NULL OR o2.status <> :refunded)
        )::int AS "categoryOverlap",
        (
          SELECT count(*)
          FROM enrollments e3
          LEFT JOIN orders o3 ON o3.id = e3.order_id
          WHERE e3.course_id = c.id
            AND (e3.order_id IS NULL OR o3.status <> :refunded)
        )::int AS enrollments
      FROM courses c
      LEFT JOIN categories cat ON cat.id = c.category_id
      WHERE c.status = :published
        AND NOT EXISTS (
          SELECT 1 FROM enrollments e
          LEFT JOIN orders o ON o.id = e.order_id
          WHERE e.user_id = :userId
            AND e.course_id = c.id
            AND (e.order_id IS NULL OR o.status <> :refunded)
        )
      ORDER BY "categoryOverlap" DESC, enrollments DESC, c.id ASC
      LIMIT :limit
      `,
      {
        replacements: { userId, published: CourseStatusEnum.published, refunded: OrderStatusEnum.refunded, limit },
        type: QueryTypes.SELECT,
      }
    );
  }

  // One grouped pass over the student's active enrollments: per category how
  // many courses they hold and how far through them they are on average.
  public async getSubjectProgress(userId: number): Promise<SubjectProgressRow[]> {
    return Database.sequelize.query<SubjectProgressRow>(
      `
      SELECT
        cat.name AS "category",
        count(DISTINCT e.course_id)::int AS courses,
        COALESCE(
          round(avg(
            CASE
              WHEN COALESCE(lt."totalLessons", 0) = 0 THEN 0
              ELSE (lt."completedLessons"::float / lt."totalLessons") * 100
            END
          )),
          0
        )::int AS percent
      FROM enrollments e
      LEFT JOIN orders o ON o.id = e.order_id
      JOIN courses c ON c.id = e.course_id
      JOIN categories cat ON cat.id = c.category_id
      LEFT JOIN (
        SELECT
          s.course_id,
          count(l.id)::int AS "totalLessons",
          count(p.id)::int AS "completedLessons"
        FROM sections s
        JOIN lessons l ON l.section_id = s.id
        LEFT JOIN progress p ON p.lesson_id = l.id AND p.user_id = :userId
        GROUP BY s.course_id
      ) lt ON lt.course_id = e.course_id
      WHERE e.user_id = :userId
        AND (e.order_id IS NULL OR o.status <> :refunded)
      GROUP BY cat.name
      ORDER BY cat.name
      `,
      { replacements: { userId, refunded: OrderStatusEnum.refunded }, type: QueryTypes.SELECT }
    );
  }

  // ---------- Teacher (owner OR course_staff — the TA path) ----------

  public async getManagedCourseIds(userId: number): Promise<number[]> {
    const rows = await Database.sequelize.query<{ id: number }>(
      `
      SELECT id FROM courses WHERE teacher_id = :userId
      UNION
      SELECT course_id AS id FROM course_staff WHERE user_id = :userId
      `,
      { replacements: { userId }, type: QueryTypes.SELECT }
    );
    return rows.map((r) => r.id);
  }

  public async getManagedCourses(courseIds: number[]): Promise<ManagedCourseRow[]> {
    if (courseIds.length === 0) return [];
    return Database.sequelize.query<ManagedCourseRow>(
      `
      SELECT
        c.id,
        c.title,
        c.slug,
        c.status,
        c.price,
        c.thumbnail_url AS "thumbnailUrl",
        c.teacher_id AS "teacherId",
        u.name AS "teacherName",
        c.updated_at AS "updatedAt",
        (SELECT count(*) FROM sections s WHERE s.course_id = c.id)::int AS sections,
        (SELECT count(*) FROM sections s JOIN lessons l ON l.section_id = s.id WHERE s.course_id = c.id)::int AS lessons,
        (SELECT count(*) FROM enrollments e WHERE e.course_id = c.id)::int AS enrollments,
        (SELECT count(*) FROM reviews r WHERE r.course_id = c.id)::int AS "reviewCount",
        COALESCE((SELECT round(avg(r.rating), 1) FROM reviews r WHERE r.course_id = c.id), 0) AS "reviewAverage"
      FROM courses c
      JOIN users u ON u.id = c.teacher_id
      WHERE c.id IN (:courseIds)
      ORDER BY c.updated_at DESC
      `,
      { replacements: { courseIds }, type: QueryTypes.SELECT }
    );
  }

  public async getCourseStatusCounts(courseIds?: number[]): Promise<StatusCountRow[]> {
    if (courseIds && courseIds.length === 0) return [];
    const where = courseIds ? "WHERE id IN (:courseIds)" : "";
    const replacements = courseIds ? { courseIds } : {};
    return Database.sequelize.query<StatusCountRow>(
      `SELECT status, count(*)::int AS count FROM courses ${where} GROUP BY status`,
      { replacements, type: QueryTypes.SELECT }
    );
  }

  public async getEnrollmentTotals(courseIds: number[]): Promise<EnrollmentTotalsRow> {
    if (courseIds.length === 0) return { students: 0, enrollments: 0 };
    const rows = await Database.sequelize.query<EnrollmentTotalsRow>(
      `
      SELECT
        count(DISTINCT user_id)::int AS students,
        count(*)::int AS enrollments
      FROM enrollments
      WHERE course_id IN (:courseIds)
      `,
      { replacements: { courseIds }, type: QueryTypes.SELECT }
    );
    return rows[0];
  }

  public async getQuizStats(courseIds: number[]): Promise<QuizStatRow[]> {
    if (courseIds.length === 0) return [];
    return Database.sequelize.query<QuizStatRow>(
      `
      SELECT
        qz.id AS "quizId",
        qz.title,
        qz.pass_score AS "passScore",
        s.course_id AS "courseId",
        count(qa.id)::int AS attempts,
        (count(qa.id) FILTER (WHERE qa.passed))::int AS passed,
        count(DISTINCT qa.user_id)::int AS students,
        COALESCE(round(avg(qa.score)), 0)::int AS "averageScore"
      FROM quizzes qz
      JOIN lessons l ON l.id = qz.lesson_id
      JOIN sections s ON s.id = l.section_id
      LEFT JOIN quiz_attempts qa ON qa.quiz_id = qz.id
      WHERE s.course_id IN (:courseIds)
      GROUP BY qz.id, qz.title, qz.pass_score, s.course_id
      ORDER BY qz.title
      `,
      { replacements: { courseIds }, type: QueryTypes.SELECT }
    );
  }

  // Weakest questions by share of wrong/skipped answers. Answers are only
  // counted when the attempt actually belonged to this question's quiz, so a
  // stray row can never pollute the ranking.
  public async getWeakestQuestions(courseIds: number[], limit: number): Promise<WeakQuestionRow[]> {
    if (courseIds.length === 0) return [];
    return Database.sequelize.query<WeakQuestionRow>(
      `
      SELECT
        qq.id AS "questionId",
        qq.question_text AS "questionText",
        qz.title AS "quizTitle",
        s.course_id AS "courseId",
        count(aa.id)::int AS answers,
        (count(aa.id) FILTER (WHERE o.id IS NULL OR NOT o.is_correct))::int AS wrong
      FROM quiz_questions qq
      JOIN quizzes qz ON qz.id = qq.quiz_id
      JOIN lessons l ON l.id = qz.lesson_id
      JOIN sections s ON s.id = l.section_id
      JOIN attempt_answers aa ON aa.question_id = qq.id
      JOIN quiz_attempts qa ON qa.id = aa.attempt_id AND qa.quiz_id = qq.quiz_id
      LEFT JOIN quiz_options o ON o.id = aa.option_id
      WHERE s.course_id IN (:courseIds)
      GROUP BY qq.id, qq.question_text, qz.title, s.course_id
      HAVING count(aa.id) > 0
      ORDER BY (count(aa.id) FILTER (WHERE o.id IS NULL OR NOT o.is_correct))::float / count(aa.id) DESC
      LIMIT :limit
      `,
      { replacements: { courseIds, limit }, type: QueryTypes.SELECT }
    );
  }

  public async getRecentEnrollments(courseIds: number[], limit: number): Promise<RecentEnrollmentRow[]> {
    if (courseIds.length === 0) return [];
    return Database.sequelize.query<RecentEnrollmentRow>(
      `
      SELECT
        e.id,
        e.course_id AS "courseId",
        e.enrolled_at AS "enrolledAt",
        u.name AS "userName",
        u.email,
        c.title AS "courseTitle"
      FROM enrollments e
      JOIN users u ON u.id = e.user_id
      JOIN courses c ON c.id = e.course_id
      WHERE e.course_id IN (:courseIds)
      ORDER BY e.enrolled_at DESC
      LIMIT :limit
      `,
      { replacements: { courseIds, limit }, type: QueryTypes.SELECT }
    );
  }

  // Daily new-enrollment counts for the trend chart. courseIds is optional so
  // the admin panel can reuse the same aggregate platform-wide; labelFormat
  // switches the bucket label between day and month starts.
  public async getEnrollmentTrend(since: Date, labelFormat: string, courseIds?: number[]): Promise<SeriesRow[]> {
    if (courseIds && courseIds.length === 0) return [];
    const courseFilter = courseIds ? "AND e.course_id IN (:courseIds)" : "";
    const replacements: { since: Date; labelFormat: string; refunded: OrderStatusEnum; courseIds?: number[] } = {
      since,
      labelFormat,
      refunded: OrderStatusEnum.refunded,
    };
    if (courseIds) replacements.courseIds = courseIds;
    return Database.sequelize.query<SeriesRow>(
      `
      SELECT
        to_char(e.enrolled_at AT TIME ZONE 'UTC', :labelFormat) AS date,
        count(*)::int AS value
      FROM enrollments e
      LEFT JOIN orders o ON o.id = e.order_id
      WHERE e.enrolled_at >= :since
        AND (e.order_id IS NULL OR o.status <> :refunded)
        ${courseFilter}
      GROUP BY 1
      `,
      { replacements, type: QueryTypes.SELECT }
    );
  }

  // Captured money only: paid orders placed in each bucket, scoped to the
  // teacher's courses (orders carry course_id directly — no enrollment join).
  public async getRevenueTrend(courseIds: number[], since: Date): Promise<SeriesRow[]> {
    if (courseIds.length === 0) return [];
    return Database.sequelize.query<SeriesRow>(
      `
      SELECT
        to_char(o.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS date,
        COALESCE(sum(o.amount), 0) AS value
      FROM orders o
      WHERE o.course_id IN (:courseIds)
        AND o.status = :paid
        AND o.created_at >= :since
      GROUP BY 1
      `,
      { replacements: { courseIds, since, paid: OrderStatusEnum.paid }, type: QueryTypes.SELECT }
    );
  }

  // One row per in-scope course with its aggregates as correlated subqueries —
  // a multi-join would multiply enrollments by lessons and skew the averages.
  // Service converts totalLessons/completed into the average completion percent.
  public async getTopCourses(limit: number, courseIds?: number[]): Promise<TopCourseRow[]> {
    if (courseIds && courseIds.length === 0) return [];
    const courseFilter = courseIds ? "WHERE c.id IN (:courseIds)" : "";
    const replacements: { limit: number; refunded: OrderStatusEnum; paid: OrderStatusEnum; courseIds?: number[] } = {
      limit,
      refunded: OrderStatusEnum.refunded,
      paid: OrderStatusEnum.paid,
    };
    if (courseIds) replacements.courseIds = courseIds;
    return Database.sequelize.query<TopCourseRow>(
      `
      SELECT
        c.id,
        c.title,
        (
          SELECT count(*)
          FROM enrollments e
          LEFT JOIN orders o ON o.id = e.order_id
          WHERE e.course_id = c.id
            AND (e.order_id IS NULL OR o.status <> :refunded)
        )::int AS enrollments,
        (
          SELECT count(*)
          FROM sections s
          JOIN lessons l ON l.section_id = s.id
          WHERE s.course_id = c.id
        )::int AS "totalLessons",
        (
          SELECT count(*)
          FROM enrollments e
          JOIN sections s ON s.course_id = e.course_id
          JOIN lessons l ON l.section_id = s.id
          JOIN progress p ON p.lesson_id = l.id AND p.user_id = e.user_id
          LEFT JOIN orders o ON o.id = e.order_id
          WHERE e.course_id = c.id
            AND (e.order_id IS NULL OR o.status <> :refunded)
        )::int AS completed,
        COALESCE(
          (SELECT round(avg(r.rating), 1) FROM reviews r WHERE r.course_id = c.id),
          0
        ) AS "rating",
        (
          SELECT COALESCE(sum(o.amount), 0)
          FROM orders o
          WHERE o.course_id = c.id
            AND o.status = :paid
        ) AS revenue
      FROM courses c
      ${courseFilter}
      ORDER BY enrollments DESC, c.id ASC
      LIMIT :limit
      `,
      { replacements, type: QueryTypes.SELECT }
    );
  }

  // Enrollment completion: raw counts here, the percentage is computed in the
  // service (same pattern as passRate). LATERAL expands each enrollment with
  // its course's lesson/completion totals in one pass — no per-row queries.
  // Courses with zero lessons never count as complete, mirroring the student
  // summary rule (totalLessons > 0 && completed >= total).
  public async getCompletionCounts(courseIds?: number[]): Promise<CompletionCountsRow> {
    if (courseIds && courseIds.length === 0) return { total: 0, complete: 0 };
    const courseFilter = courseIds ? "AND e.course_id IN (:courseIds)" : "";
    const replacements: { refunded: OrderStatusEnum; courseIds?: number[] } = {
      refunded: OrderStatusEnum.refunded,
    };
    if (courseIds) replacements.courseIds = courseIds;
    const rows = await Database.sequelize.query<CompletionCountsRow>(
      `
      SELECT
        count(*)::int AS total,
        (
          count(*) FILTER (WHERE pc."totalLessons" > 0 AND pc.done >= pc."totalLessons")
        )::int AS complete
      FROM enrollments e
      LEFT JOIN orders o ON o.id = e.order_id
      JOIN LATERAL (
        SELECT
          count(l.id)::int AS "totalLessons",
          count(p.id)::int AS done
        FROM sections s
        JOIN lessons l ON l.section_id = s.id
        LEFT JOIN progress p ON p.lesson_id = l.id AND p.user_id = e.user_id
        WHERE s.course_id = e.course_id
      ) pc ON true
      WHERE (e.order_id IS NULL OR o.status <> :refunded)
        ${courseFilter}
      `,
      { replacements, type: QueryTypes.SELECT }
    );
    return rows[0];
  }

  public async getAverageRating(courseIds?: number[]): Promise<AverageRatingRow> {
    if (courseIds && courseIds.length === 0) return { averageRating: "0" };
    const courseFilter = courseIds ? "WHERE r.course_id IN (:courseIds)" : "";
    const replacements: { courseIds?: number[] } = {};
    if (courseIds) replacements.courseIds = courseIds;
    const rows = await Database.sequelize.query<AverageRatingRow>(
      `SELECT COALESCE(round(avg(r.rating), 1), 0) AS "averageRating" FROM reviews r ${courseFilter}`,
      { replacements, type: QueryTypes.SELECT }
    );
    return rows[0];
  }

  // One attempt joins exactly one quiz → lesson → section, so no attempt can
  // be counted twice here; raw counts feed the service's percentage.
  public async getPassCounts(courseIds: number[]): Promise<PassCountsRow> {
    if (courseIds.length === 0) return { total: 0, passed: 0 };
    const rows = await Database.sequelize.query<PassCountsRow>(
      `
      SELECT
        count(*)::int AS total,
        (count(*) FILTER (WHERE qa.passed))::int AS passed
      FROM quiz_attempts qa
      JOIN quizzes qz ON qz.id = qa.quiz_id
      JOIN lessons l ON l.id = qz.lesson_id
      JOIN sections s ON s.id = l.section_id
      WHERE s.course_id IN (:courseIds)
      `,
      { replacements: { courseIds }, type: QueryTypes.SELECT }
    );
    return rows[0];
  }

  // UNION dedupes users active through both progress and quiz attempts before
  // the distinct count, so a student doing both counts once.
  public async getActiveUserCount(since: Date, courseIds?: number[]): Promise<number> {
    if (courseIds && courseIds.length === 0) return 0;
    const progressFilter = courseIds ? "AND s.course_id IN (:courseIds)" : "";
    const replacements: { since: Date; courseIds?: number[] } = { since };
    if (courseIds) replacements.courseIds = courseIds;
    const rows = await Database.sequelize.query<ActiveUserCountRow>(
      `
      SELECT count(DISTINCT user_id)::int AS count
      FROM (
        SELECT p.user_id
        FROM progress p
        JOIN lessons l ON l.id = p.lesson_id
        JOIN sections s ON s.id = l.section_id
        WHERE p.completed_at >= :since
          ${progressFilter}
        UNION
        SELECT qa.user_id
        FROM quiz_attempts qa
        JOIN quizzes qz ON qz.id = qa.quiz_id
        JOIN lessons l ON l.id = qz.lesson_id
        JOIN sections s ON s.id = l.section_id
        WHERE qa.submitted_at >= :since
          ${progressFilter}
      ) active
      `,
      { replacements, type: QueryTypes.SELECT }
    );
    return rows[0].count;
  }

  // ---------- Admin ----------

  public async getPlatformTotals(): Promise<PlatformTotalsRow> {
    const rows = await Database.sequelize.query<PlatformTotalsRow>(
      `
      SELECT
        (SELECT count(*) FROM users)::int AS users,
        (SELECT count(*) FROM users WHERE role = :student)::int AS students,
        (SELECT count(*) FROM users WHERE role = :teacher)::int AS teachers,
        (SELECT count(*) FROM users WHERE role = :admin)::int AS admins,
        (SELECT count(*) FROM users WHERE is_banned)::int AS banned,
        (SELECT count(*) FROM enrollments)::int AS enrollments,
        (SELECT count(*) FROM reviews)::int AS reviews
      `,
      {
        replacements: { student: RoleEnum.student, teacher: RoleEnum.teacher, admin: RoleEnum.admin },
        type: QueryTypes.SELECT,
      }
    );
    return rows[0];
  }

  public async getOrderStats(): Promise<OrderStatRow[]> {
    return Database.sequelize.query<OrderStatRow>(
      `
      SELECT status, count(*)::int AS count, COALESCE(sum(amount), 0) AS amount
      FROM orders
      GROUP BY status
      `,
      { type: QueryTypes.SELECT }
    );
  }

  public async getGrowth(): Promise<GrowthRow> {
    const rows = await Database.sequelize.query<GrowthRow>(
      `
      SELECT
        (SELECT count(*) FROM users WHERE created_at > now() - interval '7 days')::int AS "signups7d",
        (SELECT count(*) FROM enrollments WHERE enrolled_at > now() - interval '7 days')::int AS "enrollments7d"
      `,
      { type: QueryTypes.SELECT }
    );
    return rows[0];
  }

  // Oldest submissions first: the queue order an admin actually works through.
  public async getReviewQueue(): Promise<ReviewQueueRow[]> {
    return Database.sequelize.query<ReviewQueueRow>(
      `
      SELECT
        c.id,
        c.title,
        c.slug,
        c.price,
        c.updated_at AS "updatedAt",
        u.name AS "teacherName",
        (SELECT count(*) FROM sections s WHERE s.course_id = c.id)::int AS sections,
        (SELECT count(*) FROM sections s JOIN lessons l ON l.section_id = s.id WHERE s.course_id = c.id)::int AS lessons
      FROM courses c
      JOIN users u ON u.id = c.teacher_id
      WHERE c.status = :pending
      ORDER BY c.updated_at ASC
      `,
      { replacements: { pending: CourseStatusEnum.pending }, type: QueryTypes.SELECT }
    );
  }

  public async getLatestOrders(limit: number): Promise<LatestOrderRow[]> {
    return Database.sequelize.query<LatestOrderRow>(
      `
      SELECT
        o.id,
        o.amount,
        o.status,
        o.created_at AS "createdAt",
        u.name AS "userName",
        u.email,
        c.title AS "courseTitle",
        c.slug AS "courseSlug"
      FROM orders o
      JOIN users u ON u.id = o.user_id
      JOIN courses c ON c.id = o.course_id
      ORDER BY o.created_at DESC
      LIMIT :limit
      `,
      { replacements: { limit }, type: QueryTypes.SELECT }
    );
  }

  public async getLatestUsers(limit: number): Promise<LatestUserRow[]> {
    return Database.sequelize.query<LatestUserRow>(
      `
      SELECT id, name, email, role, is_banned AS "isBanned", created_at AS "createdAt"
      FROM users
      ORDER BY created_at DESC
      LIMIT :limit
      `,
      { replacements: { limit }, type: QueryTypes.SELECT }
    );
  }

  // Published/pending courses with zero teachable content — the publish gate
  // should prevent these; presence means data was altered outside the API.
  public async getEmptyContentCourses(): Promise<EmptyCourseRow[]> {
    return Database.sequelize.query<EmptyCourseRow>(
      `
      SELECT c.id, c.title, c.status
      FROM courses c
      WHERE c.status IN (:statuses)
        AND NOT EXISTS (
          SELECT 1 FROM sections s
          JOIN lessons l ON l.section_id = s.id
          WHERE s.course_id = c.id
        )
      ORDER BY c.updated_at DESC
      `,
      { replacements: { statuses: [CourseStatusEnum.pending, CourseStatusEnum.published] }, type: QueryTypes.SELECT }
    );
  }

  // Invariant: a paid order always produced an enrollment in its transaction.
  // A non-zero count means something bypassed orderServices — surface it.
  public async countPaidOrdersWithoutEnrollment(): Promise<number> {
    const rows = await Database.sequelize.query<{ count: number }>(
      `
      SELECT count(*)::int AS count
      FROM orders o
      LEFT JOIN enrollments e ON e.order_id = o.id
      WHERE o.status = :paid AND e.id IS NULL
      `,
      { replacements: { paid: OrderStatusEnum.paid }, type: QueryTypes.SELECT }
    );
    return rows[0].count;
  }

  // ---- Admin analytics ----

  public async getSignupTrend(since: Date, labelFormat: string): Promise<SeriesRow[]> {
    return Database.sequelize.query<SeriesRow>(
      `
      SELECT
        to_char(u.created_at AT TIME ZONE 'UTC', :labelFormat) AS date,
        count(*)::int AS value
      FROM users u
      WHERE u.created_at >= :since
      GROUP BY 1
      `,
      { replacements: { since, labelFormat }, type: QueryTypes.SELECT }
    );
  }

  // Gross/refunded per bucket from the orders themselves: an order lands in
  // the bucket it was CREATED in regardless of when it was later refunded.
  // Net is derived in the service so gross - refunded stays the single
  // source of truth for the formula.
  public async getRevenueBuckets(since: Date, labelFormat: string): Promise<RevenueBucketRow[]> {
    return Database.sequelize.query<RevenueBucketRow>(
      `
      SELECT
        to_char(o.created_at AT TIME ZONE 'UTC', :labelFormat) AS date,
        COALESCE(sum(o.amount) FILTER (WHERE o.status = :paid), 0) AS gross,
        COALESCE(sum(o.amount) FILTER (WHERE o.status = :refunded), 0) AS refunded
      FROM orders o
      WHERE o.created_at >= :since
      GROUP BY 1
      `,
      { replacements: { since, labelFormat, paid: OrderStatusEnum.paid, refunded: OrderStatusEnum.refunded },
        type: QueryTypes.SELECT }
    );
  }

  // Teachers ranked by total (active) enrollments across the courses they own.
  // course_staff are excluded — TAs assist but do not own the roster.
  public async getTopInstructors(limit: number): Promise<TopInstructorRow[]> {
    return Database.sequelize.query<TopInstructorRow>(
      `
      SELECT
        u.name,
        count(DISTINCT c.id)::int AS courses,
        (
          SELECT count(*)
          FROM enrollments e
          JOIN courses c2 ON c2.id = e.course_id
          LEFT JOIN orders o ON o.id = e.order_id
          WHERE c2.teacher_id = u.id
            AND (e.order_id IS NULL OR o.status <> :refunded)
        )::int AS enrollments,
        (
          SELECT COALESCE(sum(o2.amount), 0)
          FROM orders o2
          JOIN courses c3 ON c3.id = o2.course_id
          WHERE c3.teacher_id = u.id
            AND o2.status = :paid
        ) AS revenue
      FROM users u
      JOIN courses c ON c.teacher_id = u.id
      WHERE u.role = :teacher
      GROUP BY u.id, u.name
      ORDER BY enrollments DESC, u.id ASC
      LIMIT :limit
      `,
      { replacements: { limit, teacher: RoleEnum.teacher, refunded: OrderStatusEnum.refunded, paid: OrderStatusEnum.paid },
        type: QueryTypes.SELECT }
    );
  }

  // Activity-feed sources. Each list is capped at the feed size and ordered
  // by its own event time, which is enough: anything outside a source's top
  // N cannot make the merged top N either.
  public async getActivityOrders(limit: number): Promise<ActivityOrderRow[]> {
    return Database.sequelize.query<ActivityOrderRow>(
      `
      SELECT
        o.id,
        o.amount,
        o.status,
        COALESCE(o.refunded_at, o.created_at) AS "eventAt",
        u.name AS "userName",
        c.title AS "courseTitle"
      FROM orders o
      JOIN users u ON u.id = o.user_id
      JOIN courses c ON c.id = o.course_id
      WHERE o.status IN (:statuses)
      ORDER BY COALESCE(o.refunded_at, o.created_at) DESC
      LIMIT :limit
      `,
      {
        replacements: { statuses: [OrderStatusEnum.paid, OrderStatusEnum.refunded], limit },
        type: QueryTypes.SELECT,
      }
    );
  }

  public async getRecentPublishedCourses(limit: number): Promise<PublishedCourseRow[]> {
    return Database.sequelize.query<PublishedCourseRow>(
      `
      SELECT id, title, updated_at AS "updatedAt"
      FROM courses
      WHERE status = :published
      ORDER BY updated_at DESC
      LIMIT :limit
      `,
      { replacements: { published: CourseStatusEnum.published, limit }, type: QueryTypes.SELECT }
    );
  }

  public async getRecentActivityReviews(limit: number): Promise<ActivityReviewRow[]> {
    return Database.sequelize.query<ActivityReviewRow>(
      `
      SELECT
        r.id,
        r.rating,
        r.created_at AS "createdAt",
        c.title AS "courseTitle",
        c.slug AS "courseSlug"
      FROM reviews r
      JOIN courses c ON c.id = r.course_id
      ORDER BY r.created_at DESC
      LIMIT :limit
      `,
      { replacements: { limit }, type: QueryTypes.SELECT }
    );
  }

  public async getRecentEnrollmentEvents(limit: number): Promise<ActivityEnrollmentRow[]> {
    return Database.sequelize.query<ActivityEnrollmentRow>(
      `
      SELECT
        e.id,
        u.name AS "userName",
        c.title AS "courseTitle",
        e.enrolled_at AS "enrolledAt"
      FROM enrollments e
      JOIN users u ON u.id = e.user_id
      JOIN courses c ON c.id = e.course_id
      ORDER BY e.enrolled_at DESC
      LIMIT :limit
      `,
      { replacements: { limit }, type: QueryTypes.SELECT }
    );
  }
}
