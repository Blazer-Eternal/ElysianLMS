import { ApplicationStatusEnum } from "../enums/applicationStatusEnum";
import { NotificationTypeEnum } from "../enums/notificationTypeEnum";
import { RoleEnum } from "../enums/roleEnum";
import { JwtPayload } from "../interfaces";
import {
  ApplicationWithUsers,
  InstructorApplicationRepository,
  UserRepository,
} from "../repositories";
import { Database } from "../config";
import { AppError } from "../utils";
import { NotificationServices } from "./notificationServices";

export interface SubmitApplicationInput {
  headline: string;
  expertise: string;
  qualifications: string;
  note?: string | null;
}

/**
 * The student -> teacher pipeline. Students apply with qualifications and
 * expertise; an admin approves or rejects; approval promotes the applicant's
 * account to teacher in the same transaction as the decision, so the queue
 * and the role table can never disagree.
 */
export class InstructorApplicationServices {
  private applicationRepository = new InstructorApplicationRepository();
  private userRepository = new UserRepository();
  private notificationServices = new NotificationServices();

  // POST /instructor-application — signed-in users only (guard at route).
  public async submit(user: JwtPayload, data: SubmitApplicationInput) {
    const account = await this.userRepository.findById(user.userId);
    if (!account) throw new AppError(404, "Account not found");
    if (account.isBanned) throw new AppError(403, "Your account has been suspended.");

    // Only students may apply: teachers, TAs and admins already teach.
    if (account.role !== RoleEnum.student) {
      throw new AppError(409, "Only student accounts can apply to teach.");
    }

    // One open application at a time; a rejected one can be re-applied for.
    if (await this.applicationRepository.findPendingByUser(user.userId)) {
      throw new AppError(409, "You already have an application under review.");
    }

    const application = await this.applicationRepository.create({
      userId: user.userId,
      headline: data.headline,
      expertise: data.expertise,
      qualifications: data.qualifications,
      note: data.note ?? null,
    });

    return this.toPublic(application);
  }

  // GET /instructor-application/me — the applicant's own history.
  public async mine(userId: number) {
    const rows = await this.applicationRepository.findAllByUser(userId);
    return rows.map((row) => this.toPublic(row));
  }

  // GET /instructor-application — the admin queue (admin guard at route).
  public async list(status?: ApplicationStatusEnum, limit = 20, offset = 0) {
    const { rows, count } = await this.applicationRepository.findAll(status, { limit, offset });
    return { items: rows.map((row) => this.toPublic(row)), total: count };
  }

  // PATCH /instructor-application/:id/approve — promote in one transaction.
  public async approve(id: number, reviewer: JwtPayload, reviewNote?: string | null) {
    return this.decide(id, reviewer, ApplicationStatusEnum.approved, reviewNote);
  }

  // PATCH /instructor-application/:id/reject — role untouched.
  public async reject(id: number, reviewer: JwtPayload, reviewNote?: string | null) {
    return this.decide(id, reviewer, ApplicationStatusEnum.rejected, reviewNote);
  }

  /* ------------------------------- internals ------------------------------ */

  // Both decisions share the shape: only a pending row can be decided, the
  // write is one transaction, and the applicant hears about it in-app.
  private async decide(
    id: number,
    reviewer: JwtPayload,
    status: ApplicationStatusEnum,
    reviewNote?: string | null
  ) {
    const application = await this.applicationRepository.findById(id);
    if (!application) throw new AppError(404, "Application not found");
    if (application.status !== ApplicationStatusEnum.pending) {
      throw new AppError(409, `This application was already ${application.status}.`);
    }

    const applicant = await this.userRepository.findById(application.userId);
    if (!applicant) throw new AppError(404, "Applicant account no longer exists");

    await Database.sequelize.transaction(async (t) => {
      const [affected] = await this.applicationRepository.review(
        id,
        { status, reviewNote: reviewNote ?? null, reviewedBy: reviewer.userId },
        t
      );
      if (!affected) throw new AppError(409, "This application was already reviewed.");

      // Approval promotes the account: student -> teacher, atomically.
      if (status === ApplicationStatusEnum.approved && applicant.role === RoleEnum.student) {
        await this.userRepository.update(applicant.id, { role: RoleEnum.teacher }, t);
      }
    });

    const decision = status === ApplicationStatusEnum.approved;
    // Never fail the decision because the bell failed: the role change is
    // already committed, and the applicant can also see the status page.
    await this.notificationServices
      .notifyUser(
        application.userId,
        NotificationTypeEnum.application,
        decision ? "Instructor application approved" : "Instructor application update",
        decision
          ? "Your application was approved. You can now create and publish courses."
          : (reviewNote?.trim() ||
            "Your application was not approved this time. You are welcome to apply again."),
        decision ? "/dashboard" : "/teach"
      )
      .catch(() => undefined);

    const updated = await this.applicationRepository.findById(id);
    return this.toPublic(updated ?? application);
  }

  // Safe API shape: joins flattened, nothing internal exposed.
  private toPublic(row: InstructorApplicationLike) {
    return {
      id: row.id,
      headline: row.headline,
      expertise: row.expertise,
      qualifications: row.qualifications,
      note: row.note,
      status: row.status,
      reviewNote: row.reviewNote,
      reviewedAt: row.reviewedAt,
      createdAt: row.createdAt,
      applicant: row.applicant
        ? {
            id: row.applicant.id,
            name: row.applicant.name,
            email: row.applicant.email,
            role: row.applicant.role,
            avatarUrl: row.applicant.avatarUrl,
          }
        : undefined,
      reviewer: row.reviewer ? { id: row.reviewer.id, name: row.reviewer.name } : undefined,
    };
  }
}

// The repo's joined rows and the freshly-created row (no joins yet) both
// flow through toPublic, so it accepts either shape.
type InstructorApplicationLike = Omit<ApplicationWithUsers, "applicant" | "reviewer"> & {
  applicant?: ApplicationWithUsers["applicant"];
  reviewer?: ApplicationWithUsers["reviewer"];
};
