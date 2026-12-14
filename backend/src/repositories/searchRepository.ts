import { Op, QueryTypes } from "sequelize";
import { Database } from "../config";
import { CourseStatusEnum } from "../enums/courseStatusEnum";
import { RoleEnum } from "../enums/roleEnum";
import Models from "../models";

// Global search across the public catalog: courses, instructors, categories.
// All three are case-insensitive substring matches (ILIKE) and return a
// fixed, small shape — the frontend renders one dropdown from all of them.

export interface SearchCourseRow {
  id: number;
  title: string;
  price: number;
  thumbnailUrl: string | null;
  teacherName: string | null;
  categoryName: string | null;
}

export interface SearchInstructorRow {
  id: number;
  name: string;
  courseCount: number;
}

export interface SearchCategoryRow {
  id: number;
  name: string;
  slug: string;
}

export class SearchRepository {
  public async findCourses(q: string, limit: number): Promise<SearchCourseRow[]> {
    return Database.sequelize.query<SearchCourseRow>(
      `
      SELECT
        c.id,
        c.title,
        c.price::float8 AS price,
        c.thumbnail_url AS "thumbnailUrl",
        u.name AS "teacherName",
        cat.name AS "categoryName"
      FROM courses c
      LEFT JOIN users u ON u.id = c.teacher_id
      LEFT JOIN categories cat ON cat.id = c.category_id
      WHERE c.status = :published
        AND (c.title ILIKE :pattern OR c.description ILIKE :pattern)
      ORDER BY c.title ASC
      LIMIT :limit
      `,
      {
        replacements: { published: CourseStatusEnum.published, pattern: `%${q}%`, limit },
        type: QueryTypes.SELECT,
      }
    );
  }

  // Teachers who own at least one published course, with their course count.
  public async findInstructors(q: string, limit: number): Promise<SearchInstructorRow[]> {
    return Database.sequelize.query<SearchInstructorRow>(
      `
      SELECT
        u.id,
        u.name,
        count(c.id)::int AS "courseCount"
      FROM users u
      JOIN courses c ON c.teacher_id = u.id AND c.status = :published
      WHERE u.role = :teacher
        AND u.name ILIKE :pattern
      GROUP BY u.id
      ORDER BY "courseCount" DESC, u.name ASC
      LIMIT :limit
      `,
      {
        replacements: { published: CourseStatusEnum.published, teacher: RoleEnum.teacher, pattern: `%${q}%`, limit },
        type: QueryTypes.SELECT,
      }
    );
  }

  public async findCategories(q: string, limit: number): Promise<SearchCategoryRow[]> {
    return Models.Categories.findAll({
      where: { name: { [Op.iLike]: `%${q}%` } },
      attributes: ["id", "name", "slug"],
      order: [["name", "ASC"]],
      limit,
    });
  }
}
