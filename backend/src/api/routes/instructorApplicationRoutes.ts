import { Router } from "express";
import { InstructorApplicationController } from "../controllers/instructorApplicationControllers";
import { exceptionHandler, Guard, Validator } from "../../middleware";
import { RoleEnum } from "../../enums/roleEnum";
import {
  reviewApplicationValidator,
  submitApplicationValidator,
} from "../../validators";

const instructorApplicationRoutes = Router();

// Submitting is open to every signed-in user: the service decides who may
// actually apply (students only), so a teacher gets a clear 409 rather than
// a silent 403 from a role guard.
instructorApplicationRoutes.post(
  "/instructor-application",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Validator.check(submitApplicationValidator)),
  exceptionHandler(InstructorApplicationController.submit)
);

// The applicant's own history — never someone else's.
instructorApplicationRoutes.get(
  "/instructor-application/me",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(InstructorApplicationController.mine)
);

// Admin queue. Query filters are parsed in the controller (no body to
// feed Validator.check), same convention as search.
instructorApplicationRoutes.get(
  "/instructor-application",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Guard.grantRole(RoleEnum.admin)),
  exceptionHandler(InstructorApplicationController.list)
);

// Admin decision: approval promotes the applicant to teacher.
instructorApplicationRoutes.patch(
  "/instructor-application/:id/approve",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Guard.grantRole(RoleEnum.admin)),
  exceptionHandler(Validator.check(reviewApplicationValidator)),
  exceptionHandler(InstructorApplicationController.approve)
);

instructorApplicationRoutes.patch(
  "/instructor-application/:id/reject",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Guard.grantRole(RoleEnum.admin)),
  exceptionHandler(Validator.check(reviewApplicationValidator)),
  exceptionHandler(InstructorApplicationController.reject)
);

export default instructorApplicationRoutes;
