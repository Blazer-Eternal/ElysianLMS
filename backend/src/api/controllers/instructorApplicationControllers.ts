import { Response } from "express";
import { CustomRequestInterface } from "../../interfaces";
import { InstructorApplicationServices } from "../../services";
import { ApplicationStatusEnum } from "../../enums/applicationStatusEnum";
import { parseId } from "../../utils";

const instructorApplicationServices = new InstructorApplicationServices();

/**
 * Instructor applications. Submitting is open to any signed-in user (the
 * service rejects anyone who is not a student); every other action here is
 * admin-only and gated at the route.
 */
export class InstructorApplicationController {
  // POST /instructor-application
  static async submit(req: CustomRequestInterface, res: Response) {
    const application = await instructorApplicationServices.submit(req.user, req.body);
    return res
      .status(201)
      .json({ success: true, message: "Application submitted for review", data: application });
  }

  // GET /instructor-application/me
  static async mine(req: CustomRequestInterface, res: Response) {
    const items = await instructorApplicationServices.mine(req.user.userId);
    return res.status(200).json({ success: true, data: { items } });
  }

  // GET /instructor-application?status=&page=&limit=
  static async list(req: CustomRequestInterface, res: Response) {
    const { status, page, limit } = req.query as {
      status?: string;
      page?: string;
      limit?: string;
    };

    const parsedStatus = status as ApplicationStatusEnum | undefined;
    const pageNumber = Number(page) || 1;
    const pageSize = Number(limit) || 20;

    const result = await instructorApplicationServices.list(
      parsedStatus,
      pageSize,
      (pageNumber - 1) * pageSize
    );

    return res.status(200).json({
      success: true,
      data: { ...result, page: pageNumber, limit: pageSize },
    });
  }

  // PATCH /instructor-application/:id/approve
  static async approve(req: CustomRequestInterface, res: Response) {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid application id" });

    const application = await instructorApplicationServices.approve(
      id,
      req.user,
      req.body?.reviewNote
    );
    return res.status(200).json({ success: true, message: "Application approved", data: application });
  }

  // PATCH /instructor-application/:id/reject
  static async reject(req: CustomRequestInterface, res: Response) {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid application id" });

    const application = await instructorApplicationServices.reject(
      id,
      req.user,
      req.body?.reviewNote
    );
    return res.status(200).json({ success: true, message: "Application rejected", data: application });
  }
}
