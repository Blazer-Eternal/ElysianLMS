import { BookmarkInterface, InputBookmarkInterface } from "../interfaces";
import Models from "../models";

// The nested include (lesson → section → course) isn't visible on the
// instance type, so the repository hands back an explicit row shape.
export interface BookmarkedLessonRow {
  id: number;
  userId: number;
  lessonId: number;
  createdAt: Date;
  lesson: {
    id: number;
    title: string;
    sectionId: number;
    section: {
      id: number;
      title: string;
      courseId: number;
      course: { id: number; title: string };
    };
  };
}

export class BookmarkRepository {
  // My bookmarks newest-first, carrying the lesson → section → course chain
  // so the list can render titles without N+1 lookups.
  public async findAllByUser(userId: number): Promise<BookmarkedLessonRow[]> {
    const rows = await Models.Bookmarks.findAll({
      where: { userId },
      include: [
        {
          model: Models.Lessons,
          as: "lesson",
          attributes: ["id", "title", "sectionId"],
          include: [
            {
              model: Models.Sections,
              as: "section",
              attributes: ["id", "title", "courseId"],
              include: [{ model: Models.Courses, as: "course", attributes: ["id", "title"] }],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });
    return rows as unknown as BookmarkedLessonRow[];
  }

  public async findByUserAndLesson(userId: number, lessonId: number): Promise<BookmarkInterface | null> {
    return Models.Bookmarks.findOne({ where: { userId, lessonId } });
  }

  public async create(data: InputBookmarkInterface): Promise<BookmarkInterface> {
    return Models.Bookmarks.create(data);
  }

  public async delete(userId: number, lessonId: number): Promise<boolean> {
    return (await Models.Bookmarks.destroy({ where: { userId, lessonId } })) > 0;
  }
}
