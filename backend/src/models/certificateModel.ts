import * as Sequelize from "sequelize";
import { Database } from "../config";
import { CertificateModelInterface } from "../interfaces/certificateInterface";

const sequelize = Database.sequelize;

const Certificates = sequelize.define<CertificateModelInterface>(
  "Certificates",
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
    courseId: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    code: {
      type: Sequelize.STRING(64),
      allowNull: false,
      unique: true,
    },
    issuedAt: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.NOW,
    },
  },
  {
    tableName: "certificates",
    underscored: true,
    // issued_at is the only time column
    timestamps: false,
    indexes: [
      { name: "certificates_user_id_idx", fields: ["user_id"] },
      { name: "certificates_course_id_idx", fields: ["course_id"] },
      { name: "certificates_user_course_unique", unique: true, fields: ["user_id", "course_id"] },
    ],
  }
);

export default Certificates;
