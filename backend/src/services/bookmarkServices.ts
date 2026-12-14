import { JwtPayload } from "../interfaces";
import { BookmarkRepository, LessonRepository } from "../repositories";
import { AppError, plain } from "../utils";

export interface BookmarkView {
  id: number;
  lessonId: number;
  lessonTitle: string;
  sectionId: number;
  sectionTitle: string;
  courseId: number;
  courseTitle: string;
  createdAt: Date;
}

export class BookmarkServices {
  private bookmarkRepository = new BookmarkRepository();
  private lessonRepository = new LessonRepository();

  public async getBookmarks(user: JwtPayload): Promise<BookmarkView[]> {
    const rows = await this.bookmarkRepository.findAllByUser(user.userId);

    return rows.map((row) => {
      const bookmark = plain(row);
      return {
        id: bookmark.id,
        lessonId: bookmark.lesson.id,
        lessonTitle: bookmark.lesson.title,
        sectionId: bookmark.lesson.section.id,
        sectionTitle: bookmark.lesson.section.title,
        courseId: bookmark.lesson.section.course.id,
        courseTitle: bookmark.lesson.section.course.title,
        createdAt: bookmark.createdAt,
      };
    });
  }

  // Idempotent: bookmarking twice returns the original row (created: false)
  // so a double-click stays a 200 instead of a 409.
  public async addBookmark(
    user: JwtPayload,
    lessonId: number
  ): Promise<{ id: number; lessonId: number; createdAt: Date; created: boolean }> {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) throw new AppError(404, "Lesson not found");

    const existing = await this.bookmarkRepository.findByUserAndLesson(user.userId, lessonId);
    if (existing) {
      return { id: existing.id, lessonId: existing.lessonId, createdAt: existing.createdAt, created: false };
    }

    const bookmark = await this.bookmarkRepository.create({ userId: user.userId, lessonId });
    return { id: bookmark.id, lessonId: bookmark.lessonId, createdAt: bookmark.createdAt, created: true };
  }

  public async removeBookmark(user: JwtPayload, lessonId: number): Promise<void> {
    if (!(await this.bookmarkRepository.delete(user.userId, lessonId))) {
      throw new AppError(404, "Bookmark not found");
    }
  }
}
