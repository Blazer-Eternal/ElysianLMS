import * as Sequelize from "sequelize";
import { Database } from "../config";
import { NotificationModelInterface } from "../interfaces/notificationInterface";

const sequelize = Database.sequelize;

const Notifications = sequelize.define<NotificationModelInterface>(
  "Notifications",
  {
    id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      // nullable in the DB, but every row is materialized per user
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    type: {
      type: Sequelize.STRING(50),
      allowNull: false,
    },
    title: {
      type: Sequelize.STRING(200),
      allowNull: false,
      validate: { len: [1, 200] },
    },
    body: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    link: {
      type: Sequelize.STRING(500),
      allowNull: true,
    },
    readAt: {
      type: Sequelize.DATE,
      allowNull: true,
    },
    createdAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
  },
  {
    tableName: "notifications",
    underscored: true,
    // created_at + read_at; no updated_at
    timestamps: false,
    indexes: [
      { name: "notifications_user_id_idx", fields: ["user_id"] },
      { name: "notifications_user_read_idx", fields: ["user_id", "read_at"] },
    ],
  }
);

export default Notifications;
