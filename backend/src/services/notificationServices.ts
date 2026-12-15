import { NotificationTypeEnum } from "../enums/notificationTypeEnum";
import { RoleEnum } from "../enums/roleEnum";
import { NotificationRepository, UserRepository } from "../repositories";
import { AppError } from "../utils";

export interface NotificationAudienceInput {
  title: string;
  body?: string | null;
  link?: string | null;
  audience: "all" | "students" | "teachers";
}

export class NotificationServices {
  private notificationRepository = new NotificationRepository();
  private userRepository = new UserRepository();

  public async getNotifications(
    userId: number,
    options: { page: number; limit: number; unreadOnly: boolean }
  ) {
    const offset = (options.page - 1) * options.limit;

    const [{ rows, count }, unreadCount] = await Promise.all([
      this.notificationRepository.findAllByUser(userId, {
        limit: options.limit,
        offset,
        unreadOnly: options.unreadOnly,
      }),
      this.notificationRepository.countUnread(userId),
    ]);

    return {
      notifications: rows.map((row) => ({
        id: row.id,
        type: row.type,
        title: row.title,
        body: row.body,
        link: row.link,
        readAt: row.readAt,
        isRead: row.readAt !== null,
        createdAt: row.createdAt,
      })),
      unreadCount,
      pagination: {
        page: options.page,
        limit: options.limit,
        total: count,
        totalPages: Math.ceil(count / options.limit),
      },
    };
  }

  // Marks one of MY rows read. Someone else's notification is a 404 —
  // not the caller's business whether it exists.
  public async markRead(userId: number, id: number): Promise<{ id: number; readAt: Date }> {
    const notification = await this.notificationRepository.findById(id);
    if (!notification || (notification.userId !== null && notification.userId !== userId)) {
      throw new AppError(404, "Notification not found");
    }

    if (!notification.readAt) {
      await this.notificationRepository.markRead(id);
      const updated = await this.notificationRepository.findById(id);
      return { id, readAt: updated?.readAt ?? new Date() };
    }

    return { id, readAt: notification.readAt };
  }

  public async markAllRead(userId: number): Promise<number> {
    return this.notificationRepository.markAllRead(userId);
  }

  // One row for one user — used by flows (payment confirmed, course
  // published, certificate earned) that must never fail their main action.
  public async notifyUser(
    userId: number,
    type: NotificationTypeEnum,
    title: string,
    body?: string | null,
    link?: string | null
  ): Promise<void> {
    await this.notificationRepository.createMany([
      { userId, type, title, body: body ?? null, link: link ?? null },
    ]);
  }

  // Admin: fan a message out to every targeted, non-banned user. Broadcasts
  // are materialized per user at creation time so read-state stays per-user.
  public async createBroadcast(data: NotificationAudienceInput): Promise<{ created: number }> {
    const role =
      data.audience === "students"
        ? RoleEnum.student
        : data.audience === "teachers"
          ? RoleEnum.teacher
          : undefined;

    const userIds = await this.userRepository.findActiveIdsByRole(role);
    const created = await this.notificationRepository.createMany(
      userIds.map((userId) => ({
        userId,
        type: NotificationTypeEnum.announcement,
        title: data.title,
        body: data.body ?? null,
        link: data.link ?? null,
      }))
    );

    return { created };
  }
}
