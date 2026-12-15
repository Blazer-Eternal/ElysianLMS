import { Router } from "express";
import { NotificationController } from "../controllers/notificationControllers";
import { exceptionHandler, Guard, Validator } from "../../middleware";
import { RoleEnum } from "../../enums/roleEnum";
import { createNotificationValidator } from "../../validators";

const notificationRoutes = Router();

// My inbox (any signed-in user)
notificationRoutes.get(
  "/notification",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(NotificationController.getNotifications)
);

// Declared before /:id/read so "read-all" can never be read as an id
notificationRoutes.post(
  "/notification/read-all",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(NotificationController.markAllRead)
);

notificationRoutes.post(
  "/notification/:id/read",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(NotificationController.markRead)
);

// Admin broadcast, fanned out to targeted non-banned users
notificationRoutes.post(
  "/notification",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Guard.grantRole(RoleEnum.admin)),
  exceptionHandler(Validator.check(createNotificationValidator)),
  exceptionHandler(NotificationController.createBroadcast)
);

export default notificationRoutes;
