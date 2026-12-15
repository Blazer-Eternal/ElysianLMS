import { Request, Response } from "express";
import { CustomRequestInterface } from "../../interfaces";
import { CertificateServices } from "../../services";

const certificateServices = new CertificateServices();

export class CertificateController {
  // GET /certificate/mine — certificates earned by the signed-in student
  static async getMine(req: CustomRequestInterface, res: Response) {
    const certificates = await certificateServices.getMine(req.user);
    return res.status(200).json({ success: true, data: certificates });
  }

  // POST /certificate { courseId } — manual claim; idempotent when eligible
  static async issue(req: CustomRequestInterface, res: Response) {
    const certificate = await certificateServices.issue(req.user, req.body.courseId);
    return res.status(201).json({ success: true, message: "Certificate issued", data: certificate });
  }

  // GET /certificate/verify/:code — public: no auth, no email exposure
  static async verify(req: Request, res: Response) {
    const raw = req.params.code;
    const code = (Array.isArray(raw) ? raw[0] : raw ?? "").trim();
    if (!code) return res.status(400).json({ success: false, message: "Certificate code required" });

    const certificate = await certificateServices.verify(code);
    return res.status(200).json({ success: true, data: certificate });
  }
}
