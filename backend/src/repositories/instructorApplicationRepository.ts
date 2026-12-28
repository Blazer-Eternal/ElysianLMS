import { Transaction } from "sequelize";
import { ApplicationStatusEnum } from "../enums/applicationStatusEnum";
import {
  InputInstructorApplicationInterface,
  InstructorApplicationInterface,
} from "../interfaces";
import Models from "../models";

/** Applicant + reviewer joined in, which is what the admin queue renders. */
export type ApplicationWithUsers = InstructorApplicationInterface & {
  applicant?: {
    id: number;
    name: string;
    email: string;
    role: string;
    avatarUrl: string | null;
  } | null;
  reviewer?: { id: number; name: string } | null;
};

const APPLICANT_ATTRS = ["id", "name", "email", "role", "avatarUrl"];

export class InstructorApplicationRepository {
  // The pending row a user already has (partial unique index guarantees
  // at most one; this check gives the friendly 409 before hitting it).
  public async findPendingByUser(userId: number): Promise<InstructorApplicationInterface | null> {
    return Models.InstructorApplications.findOne({
      where: { userId, status: ApplicationStatusEnum.pending },
    });
  }

  // The applicant's own history, newest first — powers their status page.
  public async findAllByUser(userId: number): Promise<ApplicationWithUsers[]> {
    return Models.InstructorApplications.findAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
      include: [{ model: Models.Users, as: "applicant", attributes: APPLICANT_ATTRS }],
    });
  }

  public async findById(id: number): Promise<ApplicationWithUsers | null> {
    return Models.InstructorApplications.findByPk(id, {
      include: [
        { model: Models.Users, as: "applicant", attributes: APPLICANT_ATTRS },
        { model: Models.Users, as: "reviewer", attributes: ["id", "name"] },
      ],
    });
  }

  // Admin queue, optionally narrowed to one status, newest first.
  public async findAll(
    status?: ApplicationStatusEnum,
    options: { limit: number; offset: number } = { limit: 50, offset: 0 }
  ): Promise<{ rows: ApplicationWithUsers[]; count: number }> {
    return Models.InstructorApplications.findAndCountAll({
      where: status ? { status } : {},
      order: [
        // pending first (the queue's working set), then newest submissions.
        // Fully qualified: the joined users table has created_at too, so a
        // bare column is ambiguous in Postgres.
        Models.InstructorApplications.sequelize!.literal(
          `("InstructorApplications"."status" = 'pending') DESC, "InstructorApplications"."created_at" DESC`
        ),
      ],
      limit: options.limit,
      offset: options.offset,
      include: [
        { model: Models.Users, as: "applicant", attributes: APPLICANT_ATTRS },
        { model: Models.Users, as: "reviewer", attributes: ["id", "name"] },
      ],
    });
  }

  // Dashboard badge: how many applications are waiting on a decision.
  public async countPending(): Promise<number> {
    return Models.InstructorApplications.count({
      where: { status: ApplicationStatusEnum.pending },
    });
  }

  public async countByStatus(): Promise<Record<ApplicationStatusEnum, number>> {
    const rows = await Models.InstructorApplications.findAll({
      attributes: ["status", [Models.InstructorApplications.sequelize!.fn("COUNT", "*"), "count"]],
      group: ["status"],
      raw: true,
    });

    const counts = {
      [ApplicationStatusEnum.pending]: 0,
      [ApplicationStatusEnum.approved]: 0,
      [ApplicationStatusEnum.rejected]: 0,
    } as Record<ApplicationStatusEnum, number>;

    for (const row of rows as unknown as Array<{ status: ApplicationStatusEnum; count: string }>) {
      counts[row.status] = Number(row.count);
    }
    return counts;
  }

  public async create(
    data: InputInstructorApplicationInterface,
    transaction?: Transaction
  ): Promise<InstructorApplicationInterface> {
    return Models.InstructorApplications.create(data, { transaction });
  }

  // Decision write: status, note, reviewer and timestamp in one shot.
  public async review(
    id: number,
    data: {
      status: ApplicationStatusEnum;
      reviewNote?: string | null;
      reviewedBy: number;
    },
    transaction?: Transaction
  ): Promise<[affectedCount: number]> {
    return Models.InstructorApplications.update(
      {
        status: data.status,
        reviewNote: data.reviewNote ?? null,
        reviewedBy: data.reviewedBy,
        reviewedAt: new Date(),
      },
      { where: { id, status: ApplicationStatusEnum.pending }, transaction }
    );
  }
}
