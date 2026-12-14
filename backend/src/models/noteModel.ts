import * as Sequelize from "sequelize";
import { Database } from "../config";
import { NoteModelInterface } from "../interfaces/noteInterface";

const sequelize = Database.sequelize;

const LessonNotes = sequelize.define<NoteModelInterface>(
  "LessonNotes",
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
    lessonId: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    content: {
      type: Sequelize.TEXT,
      allowNull: false,
      validate: { len: [1, 5000] },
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
    tableName: "lesson_notes",
    underscored: true,
    timestamps: true,
    indexes: [{ name: "lesson_notes_user_lesson_idx", fields: ["user_id", "lesson_id"] }],
  }
);

export default LessonNotes;
