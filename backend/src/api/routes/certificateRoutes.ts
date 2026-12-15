import { Router } from "express";
import { CertificateController } from "../controllers/certificateControllers";
import { exceptionHandler, Guard, Validator } from "../../middleware";
import { createCertificateValidator } from "../../validators";

const certificateRoutes = Router();

// Public verification: anyone holding a code can check it. The payload
// exposes name, course and date only — never an email address.
certificateRoutes.get(
  "/certificate/verify/:code",
  exceptionHandler(CertificateController.verify)
);

certificateRoutes.get(
  "/certificate/mine",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(CertificateController.getMine)
);

// Manual claim; idempotent (a second claim returns the original code)
certificateRoutes.post(
  "/certificate",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Validator.check(createCertificateValidator)),
  exceptionHandler(CertificateController.issue)
);

export default certificateRoutes;
