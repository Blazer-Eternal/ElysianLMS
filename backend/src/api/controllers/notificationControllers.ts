import { Request, Response } from "express";
import { CustomRequestInterface } from "../../interfaces";
import { NotificationServices } from "../../services";
import { parseId } from "../../utils";

const notificationServices = new NotificationServices();

function parseListQuery(req: Request) {
  const pageRaw = Number(req.query.page);
  const limitRaw = Number(req.query.limit);

  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 100) : 20;
  const unreadOnly = req.query.unreadOnly === "true" || req.query.unreadOnly === "1";

  return { page, limit, unreadOnly };
}

export class NotificationController {
  // GET /notification?page&limit&unreadOnly — my inbox with unread badge count
  static async getNotifications(req: CustomRequestInterface, res: Response) {
    const data = await notificationServices.getNotifications(
      req.user.userId,
      parseListQuery(req)
    );
    return res.status(200).json({ success: true, data });
  }

  // POST /notification/:id/read — idempotent; already-read stays a 200
  static async markRead(req: CustomRequestInterface, res: Response) {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid notification id" });

    const result = await notificationServices.markRead(req.user.userId, id);
    return res.status(200).json({ success: true, data: result });
  }

  // POST /notification/read-all — clears the badge in one call
  static async markAllRead(req: CustomRequestInterface, res: Response) {
    const updated = await notificationServices.markAllRead(req.user.userId);
    return res.status(200).json({ success: true, message: `${updated} notification(s) marked read` });
  }

  // POST /notification { title, body?, link?, audience } — admin broadcast,
  // materialized into one row per targeted, non-banned user
  static async createBroadcast(req: CustomRequestInterface, res: Response) {
    const result = await notificationServices.createBroadcast(req.body);
    return res.status(201).json({
      success: true,
      message: `Broadcast sent to ${result.created} user(s)`,
      data: result,
    });
  }
}
