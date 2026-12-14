import { z } from "zod";

export const notificationAudienceValidator = z.enum(["all", "students", "teachers"]);

export const createNotificationValidator = z.object({
  title: z.string().trim().min(1).max(200),
  body: z.string().trim().max(2000).nullable().optional(),
  link: z.string().trim().max(500).nullable().optional(),
  audience: notificationAudienceValidator.default("all"),
});
