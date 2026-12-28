import * as Sequelize from "sequelize";
import { ApplicationStatusEnum } from "../enums/applicationStatusEnum";

/** A student's application to become an instructor. */
export interface InputInstructorApplicationInterface {
  userId: number;
  headline: string;
  expertise: string;
  qualifications: string;
  note?: string | null;
  status?: ApplicationStatusEnum;
  reviewNote?: string | null;
  reviewedAt?: Date | null;
  reviewedBy?: number | null;
}

export interface InstructorApplicationInterface extends InputInstructorApplicationInterface {
  id: number;
  note: string | null;
  status: ApplicationStatusEnum;
  reviewNote: string | null;
  reviewedAt: Date | null;
  reviewedBy: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface InstructorApplicationModelInterface
  extends Sequelize.Model<InstructorApplicationInterface, InputInstructorApplicationInterface>,
    InstructorApplicationInterface {}
