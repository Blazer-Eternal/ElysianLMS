import crypto from "crypto";
import { UniqueConstraintError } from "sequelize";
import { NotificationTypeEnum } from "../enums/notificationTypeEnum";
import { CertificateInterface, JwtPayload } from "../interfaces";
import {
  CertificateRepository,
  CourseRepository,
  EnrollmentRepository,
  LessonRepository,
  ProgressRepository,
  SectionRepository,
} from "../repositories";
import { AppError, plain } from "../utils";
import { NotificationServices } from "./notificationServices";

// Human-transcribable alphabet: no I/O/0/1, so codes survive being read
// off a screen and typed into the verification page.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_ATTEMPTS = 3;

function generateCode(): string {
  const bytes = crypto.randomBytes(12);
  let raw = "";
  for (let i = 0; i < 12; i += 1) raw += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return `ELY-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export interface CertificateView {
  id: number;
  code: string;
  courseId: number;
  courseTitle: string;
  issuedAt: Date;
}

interface CertificateWithCourse extends CertificateInterface {
  user?: { name: string };
  course?: { id: number; title: string; teacher?: { name: string } };
}

/**
 * Certificates of completion. Eligibility is deliberately strict: an
 * enrolment AND every lesson of the course completed. Opening lessons is
 * never enough — progress rows are the source of truth.
 */
export class CertificateServices {
  private certificateRepository = new CertificateRepository();
  private courseRepository = new CourseRepository();
  private enrollmentRepository = new EnrollmentRepository();
  private sectionRepository = new SectionRepository();
  private lessonRepository = new LessonRepository();
  private progressRepository = new ProgressRepository();
  private notificationServices = new NotificationServices();

  private async lessonIdsOfCourse(courseId: number): Promise<number[]> {
    const sections = await this.sectionRepository.findAllByCourse(courseId);
    const ids: number[] = [];
    for (const section of sections) {
      const lessons = await this.lessonRepository.findAllBySection(section.id);
      ids.push(...lessons.map((lesson) => lesson.id));
    }
    return ids;
  }

  private toView(row: CertificateInterface, courseTitle: string): CertificateView {
    const item = plain(row);
    return {
      id: item.id,
      code: item.code,
      courseId: item.courseId,
      courseTitle,
      issuedAt: item.issuedAt,
    };
  }

  /** Certificates earned by the signed-in student, newest first. */
  public async getMine(user: JwtPayload): Promise<CertificateView[]> {
    const rows = await this.certificateRepository.findAllByUser(user.userId);
    return rows.map((row) => {
      const item = plain(row) as CertificateWithCourse;
      return this.toView(item, item.course?.title ?? "Course");
    });
  }

  /**
   * Create (or return the existing) certificate for a finished course.
   * Idempotent: a second claim is a 200 with the original code.
   */
  public async issue(user: JwtPayload, courseId: number): Promise<CertificateView> {
    const course = await this.courseRepository.findById(courseId);
    if (!course) throw new AppError(404, "Course not found");

    const existing = await this.certificateRepository.findByUserAndCourse(user.userId, courseId);
    if (existing) return this.toView(existing, course.title);

    const enrollment = await this.enrollmentRepository.findByUserAndCourse(user.userId, courseId);
    if (!enrollment) {
      throw new AppError(400, "Enroll in this course before claiming a certificate");
    }

    const lessonIds = await this.lessonIdsOfCourse(courseId);
    if (lessonIds.length === 0) {
      throw new AppError(400, "This course has no lessons yet");
    }

    const completed = await this.progressRepository.findCompletedLessonIds(user.userId, lessonIds);
    if (completed.length < lessonIds.length) {
      throw new AppError(400, "Finish every lesson in the course first");
    }

    const certificate = await this.createWithUniqueCode(user.userId, courseId);
    await this.notify(user.userId, certificate.code, course.title);
    return this.toView(certificate, course.title);
  }

  /**
   * Fire-and-forget variant used by progressServices when the final
   * lesson is completed: never throws, never blocks the progress save.
   */
  public async issueIfEligible(userId: number, courseId: number): Promise<void> {
    try {
      if (await this.certificateRepository.findByUserAndCourse(userId, courseId)) return;

      const enrollment = await this.enrollmentRepository.findByUserAndCourse(userId, courseId);
      if (!enrollment) return;

      const course = await this.courseRepository.findById(courseId);
      if (!course) return;

      const lessonIds = await this.lessonIdsOfCourse(courseId);
      if (lessonIds.length === 0) return;

      const completed = await this.progressRepository.findCompletedLessonIds(userId, lessonIds);
      if (completed.length < lessonIds.length) return;

      const certificate = await this.createWithUniqueCode(userId, courseId);
      await this.notify(userId, certificate.code, course.title);
    } catch {
      // Certificate issuance is a bonus, never a reason to fail the
      // lesson-completion request that triggered it.
    }
  }

  /** Public verification: name, course and date only — no email exposure. */
  public async verify(code: string) {
    const certificate = await this.certificateRepository.findByCode(code.trim().toUpperCase());
    if (!certificate) throw new AppError(404, "Certificate not found");

    const row = plain(certificate) as CertificateWithCourse;
    return {
      code: row.code,
      issuedAt: row.issuedAt,
      studentName: row.user?.name ?? "Student",
      courseTitle: row.course?.title ?? "Course",
      courseId: row.courseId,
      instructorName: row.course?.teacher?.name ?? "Elysian instructor",
    };
  }

  /* ------------------------------ internals ------------------------------ */

  private async createWithUniqueCode(userId: number, courseId: number): Promise<CertificateInterface> {
    let lastError: unknown;

    for (let attempt = 0; attempt < CODE_ATTEMPTS; attempt += 1) {
      try {
        return await this.certificateRepository.create({
          userId,
          courseId,
          code: generateCode(),
        });
      } catch (error) {
        lastError = error;

        // (user_id, course_id) race: someone else claimed it first —
        // hand back their certificate instead of failing.
        const existing = await this.certificateRepository.findByUserAndCourse(userId, courseId);
        if (existing) return existing;

        // Otherwise it was a code collision: regenerate and retry.
        if (!(error instanceof UniqueConstraintError)) throw error;
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new AppError(500, "Could not issue a certificate right now");
  }

  private async notify(userId: number, code: string, courseTitle: string): Promise<void> {
    await this.notificationServices.notifyUser(
      userId,
      NotificationTypeEnum.certificate,
      "Certificate earned",
      `You finished “${courseTitle}”. Your certificate is ready.`,
      `/verify/${code}`
    );
  }
}
