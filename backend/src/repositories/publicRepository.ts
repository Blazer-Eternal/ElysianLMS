import { QueryTypes } from "sequelize";
import { Database } from "../config";
import { CourseStatusEnum } from "../enums/courseStatusEnum";
import { RoleEnum } from "../enums/roleEnum";
import Models from "../models";

// Marketing landing-page data. Everything here is public, cheap to compute
// and must never blow up on an empty table — counts return 0, joins return [].

export interface PublicStatsInterface {
  students: number;
  instructors: number;
  courses: number;
  lessons: number;
  enrollments: number;
  completions: number;
  reviews: number;
  categories: number;
}

export interface PublicInstructorRow {
  id: number;
  name: string;
  avatarUrl: string | null;
  headline: string | null;
  bio: string | null;
  courses: number;
  students: number;
  rating: number;
}

export interface PublicTestimonialRow {
  id: number;
  rating: number;
  comment: string;
  createdAt: Date;
  studentName: string;
  courseTitle: string;
  courseId: number;
}

export class PublicRepository {
  public async getStats(): Promise<PublicStatsInterface> {
    const [students, instructors, courses, lessons, enrollments, completions, reviews, categories] =
      await Promise.all([
        Models.Users.count({ where: { role: RoleEnum.student } }),
        Models.Users.count({ where: { role: RoleEnum.teacher } }),
        Models.Courses.count({ where: { status: CourseStatusEnum.published } }),
        Models.Lessons.count(),
        Models.Enrollments.count(),
        Models.Progress.count(),
        Models.Reviews.count(),
        Models.Categories.count(),
      ]);

    return { students, instructors, courses, lessons, enrollments, completions, reviews, categories };
  }

  // Teachers with at least one published course, ranked by total students.
  // Correlated subqueries keep each aggregate over the published courses only
  // (a naive join would multiply review rows by enrollments and skew the rating).
  public async getInstructors(limit: number): Promise<PublicInstructorRow[]> {
    return Database.sequelize.query<PublicInstructorRow>(
      `
      SELECT
        u.id,
        u.name,
        u.avatar_url AS "avatarUrl",
        u.headline,
        u.bio,
        (
          SELECT count(*) FROM courses c
          WHERE c.teacher_id = u.id AND c.status = :published
        )::int AS courses,
        (
          SELECT count(*) FROM enrollments e
          JOIN courses c ON c.id = e.course_id
          WHERE c.teacher_id = u.id AND c.status = :published
        )::int AS students,
        COALESCE(
          (
            SELECT round(avg(r.rating), 1) FROM reviews r
            JOIN courses c ON c.id = r.course_id
            WHERE c.teacher_id = u.id AND c.status = :published
          )::float8,
          0
        ) AS rating
      FROM users u
      WHERE u.role = :teacher
        AND EXISTS (
          SELECT 1 FROM courses c
          WHERE c.teacher_id = u.id AND c.status = :published
        )
      ORDER BY students DESC, u.name ASC
      LIMIT :limit
      `,
      {
        replacements: { published: CourseStatusEnum.published, teacher: RoleEnum.teacher, limit },
        type: QueryTypes.SELECT,
      }
    );
  }

  // Highlighted reviews: written, high-rated, on a course that is actually
  // visible to students.
  public async getTestimonials(limit: number): Promise<PublicTestimonialRow[]> {
    return Database.sequelize.query<PublicTestimonialRow>(
      `
      SELECT
        r.id,
        r.rating,
        r.comment,
        r.created_at AS "createdAt",
        u.name AS "studentName",
        c.title AS "courseTitle",
        c.id AS "courseId"
      FROM reviews r
      JOIN users u ON u.id = r.user_id
      JOIN courses c ON c.id = r.course_id
      WHERE r.comment IS NOT NULL
        AND r.rating >= 4
        AND c.status = :published
      ORDER BY r.created_at DESC
      LIMIT :limit
      `,
      { replacements: { published: CourseStatusEnum.published, limit }, type: QueryTypes.SELECT }
    );
  }
}
