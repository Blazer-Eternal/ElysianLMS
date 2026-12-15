import { Request, Response } from "express";
import { PublicServices } from "../../services";

const publicServices = new PublicServices();

/**
 * Anonymous marketing reads for the landing page. Nothing here is
 * per-user, and every payload is safe to cache at the edge later.
 */
export class PublicController {
  // GET /public/stats — live platform counters
  static async getStats(_req: Request, res: Response) {
    const stats = await publicServices.getStats();
    return res.status(200).json({ success: true, data: stats });
  }

  // GET /public/instructors — top instructors by enrollment
  static async getInstructors(_req: Request, res: Response) {
    const instructors = await publicServices.getInstructors();
    return res.status(200).json({ success: true, data: instructors });
  }

  // GET /public/testimonials — recent high-rating reviews
  static async getTestimonials(_req: Request, res: Response) {
    const testimonials = await publicServices.getTestimonials();
    return res.status(200).json({ success: true, data: testimonials });
  }
}
