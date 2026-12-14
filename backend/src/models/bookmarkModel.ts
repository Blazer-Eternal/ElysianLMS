import * as Sequelize from "sequelize";
import { Database } from "../config";
import { BookmarkModelInterface } from "../interfaces/bookmarkInterface";

const sequelize = Database.sequelize;

const Bookmarks = sequelize.define<BookmarkModelInterface>(
  "Bookmarks",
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
    createdAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
  },
  {
    tableName: "bookmarks",
    underscored: true,
    // created_at is the only time column
    timestamps: true,
    updatedAt: false,
    indexes: [
      { name: "bookmarks_user_lesson_unique", unique: true, fields: ["user_id", "lesson_id"] },
    ],
  }
);

export default Bookmarks;
