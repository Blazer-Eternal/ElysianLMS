import * as Sequelize from "sequelize";
import { NotificationTypeEnum } from "../enums/notificationTypeEnum";

export interface InputNotificationInterface {
  // Nullable in the schema; broadcasts are materialized one row per user,
  // so application code always sets it.
  userId: number | null;
  type: NotificationTypeEnum;
  title: string;
  body?: string | null;
  link?: string | null;
}

export interface NotificationInterface extends InputNotificationInterface {
  id: number;
  body: string | null;
  link: string | null;
  readAt: Date | null;
  createdAt: Date;
}

export interface NotificationModelInterface
  extends Sequelize.Model<NotificationInterface, InputNotificationInterface>,
    NotificationInterface {}
