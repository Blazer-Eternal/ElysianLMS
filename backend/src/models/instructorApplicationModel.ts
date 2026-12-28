import * as Sequelize from "sequelize";
import { Database } from "../config";
import { ApplicationStatusEnum } from "../enums/applicationStatusEnum";
import { InstructorApplicationModelInterface } from "../interfaces/instructorApplicationInterface";

const sequelize = Database.sequelize;

const InstructorApplications = sequelize.define<InstructorApplicationModelInterface>(
  "InstructorApplications",
  {
    id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    headline: {
      type: Sequelize.STRING(120),
      allowNull: false,
      validate: { len: [3, 120] },
    },
    expertise: {
      type: Sequelize.STRING(255),
      allowNull: false,
    },
    qualifications: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    note: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    status: {
      type: Sequelize.ENUM(...Object.values(ApplicationStatusEnum)),
      allowNull: false,
      defaultValue: ApplicationStatusEnum.pending,
    },
    reviewNote: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    reviewedAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    reviewedBy: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    createdAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
  },
  {
    tableName: "instructor_applications",
    underscored: true,
    timestamps: true,
  }
);

export default InstructorApplications;
