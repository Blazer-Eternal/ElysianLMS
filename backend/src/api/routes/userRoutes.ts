import { Router } from "express";
import { UserController } from "../controllers/userControllers";
import { exceptionHandler, Guard, Validator } from "../../middleware";
import { RoleEnum } from "../../enums/roleEnum";
import { assignRoleValidator, updateProfileValidator } from "../../validators";

const userRoutes = Router();

// Self-profile routes — declared before /:id so "me" is never parsed as an id.
// Any signed-in user; role and email have their own dedicated paths.
userRoutes.get(
  "/me",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(UserController.getMe)
);

userRoutes.patch(
  "/me",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Validator.check(updateProfileValidator)),
  exceptionHandler(UserController.updateMe)
);

// Admin: view all users
userRoutes.get(
  "/",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Guard.grantRole(RoleEnum.admin)),
  exceptionHandler(UserController.getAllUsers)
);

// Admin: assign role to a user (e.g. promote to teacher)
userRoutes.patch(
  "/:id/role",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Guard.grantRole(RoleEnum.admin)),
  exceptionHandler(Validator.check(assignRoleValidator)),
  exceptionHandler(UserController.assignRole)
);

// Admin: delete a user
userRoutes.delete(
  "/:id",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Guard.grantRole(RoleEnum.admin)),
  exceptionHandler(UserController.deleteUser)
);

export default userRoutes;
