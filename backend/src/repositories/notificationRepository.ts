import { Op, Transaction } from "sequelize";
import { InputNotificationInterface, NotificationInterface } from "../interfaces";
import Models from "../models";

export class NotificationRepository {
  // Scope: my rows plus platform-wide broadcasts (user_id IS NULL, kept for
  // forward compatibility — broadcasts are normally materialized per user).
  private scope(userId: number) {
    return { [Op.or]: [{ userId }, { userId: null }] };
  }

  public async findAllByUser(
    userId: number,
    options: { limit: number; offset: number; unreadOnly: boolean }
  ): Promise<{ rows: NotificationInterface[]; count: number }> {
    const where = this.scope(userId);
    if (options.unreadOnly) Object.assign(where, { readAt: null });

    return Models.Notifications.findAndCountAll({
      where,
      order: [["createdAt", "DESC"]],
      limit: options.limit,
      offset: options.offset,
    });
  }

  public async countUnread(userId: number): Promise<number> {
    return Models.Notifications.count({
      where: { ...this.scope(userId), readAt: null },
    });
  }

  public async findById(id: number): Promise<NotificationInterface | null> {
    return Models.Notifications.findByPk(id);
  }

  public async markRead(id: number): Promise<void> {
    await Models.Notifications.update({ readAt: new Date() }, { where: { id, readAt: null } });
  }

  public async markAllRead(userId: number): Promise<number> {
    const [affected] = await Models.Notifications.update(
      { readAt: new Date() },
      { where: { ...this.scope(userId), readAt: null } }
    );
    return affected;
  }

  // Broadcasts fan out into one row per targeted user at creation time, so
  // read-state stays per-user without any marker-table bookkeeping.
  public async createMany(
    rows: InputNotificationInterface[],
    transaction?: Transaction
  ): Promise<number> {
    if (rows.length === 0) return 0;
    await Models.Notifications.bulkCreate(rows, { transaction });
    return rows.length;
  }
}
