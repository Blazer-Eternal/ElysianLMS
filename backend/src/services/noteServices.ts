import { JwtPayload, NoteInterface } from "../interfaces";
import { CourseRepository, LessonRepository, NoteRepository, SectionRepository } from "../repositories";
import { AppError } from "../utils";
import { canManageCourse, isCourseStudent } from "./accessControl";

export class NoteServices {
  private noteRepository = new NoteRepository();
  private lessonRepository = new LessonRepository();
  private sectionRepository = new SectionRepository();
  private courseRepository = new CourseRepository();

  // Same gate as lessonServices.getLessonForViewing: enrolled student,
  // preview lesson, or course staff may see the lesson — and therefore
  // attach notes to it.
  private async assertCanViewLesson(user: JwtPayload, lessonId: number): Promise<void> {
    const lesson = await this.lessonRepository.findById(lessonId);
    if (!lesson) throw new AppError(404, "Lesson not found");

    const section = await this.sectionRepository.findById(lesson.sectionId);
    if (!section) throw new AppError(404, "Section not found");

    const course = await this.courseRepository.findById(section.courseId);
    if (!course) throw new AppError(404, "Course not found");

    const allowed =
      lesson.isPreview ||
      (await canManageCourse(user, course)) ||
      (await isCourseStudent(user.userId, course.id));

    if (!allowed) throw new AppError(403, "Enroll in this course to view the lesson");
  }

  // My notes on a lesson, newest first. Rows are scoped by user_id in the
  // query itself, so there is nothing else to leak.
  public async getNotes(user: JwtPayload, lessonId: number): Promise<NoteInterface[]> {
    return this.noteRepository.findAllByUserAndLesson(user.userId, lessonId);
  }

  public async createNote(user: JwtPayload, lessonId: number, content: string): Promise<NoteInterface> {
    await this.assertCanViewLesson(user, lessonId);
    return this.noteRepository.create({ userId: user.userId, lessonId, content });
  }

  // Ownership: someone else's note is reported as 404, not 403 — its
  // existence is not the caller's business.
  public async updateNote(user: JwtPayload, id: number, content: string): Promise<NoteInterface> {
    const note = await this.noteRepository.findById(id);
    if (!note || note.userId !== user.userId) throw new AppError(404, "Note not found");

    await this.noteRepository.update(id, { content });
    // re-read so updatedAt reflects the database's value
    return (await this.noteRepository.findById(id))!;
  }

  public async deleteNote(user: JwtPayload, id: number): Promise<void> {
    const note = await this.noteRepository.findById(id);
    if (!note || note.userId !== user.userId) throw new AppError(404, "Note not found");

    await this.noteRepository.delete(id);
  }
}
