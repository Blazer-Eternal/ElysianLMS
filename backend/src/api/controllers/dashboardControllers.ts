import { Response } from "express";
import { CustomRequestInterface } from "../../interfaces";
import { AdminRange, DashboardServices } from "../../services";

const dashboardServices = new DashboardServices();

const ADMIN_RANGES: string[] = ["7d", "30d", "90d", "12m"];

// The window is cosmetic — an unknown or absent ?range falls back to the
// default instead of 400ing, so a stale bookmark can't break the dashboard.
const parseAdminRange = (value: unknown): AdminRange =>
  typeof value === "string" && ADMIN_RANGES.includes(value) ? (value as AdminRange) : "30d";

// Read-only aggregates — student/teacher carry no params; every scope decision
// lives in the service (identity for student/teacher, role gate at the route
// for admin). The admin range is the one query input, validated here.
export class DashboardController {
  static async getStudentDashboard(req: CustomRequestInterface, res: Response) {
    const data = await dashboardServices.getStudentDashboard(req.user);
    return res.status(200).json({ success: true, data });
  }

  static async getTeacherDashboard(req: CustomRequestInterface, res: Response) {
    const data = await dashboardServices.getTeacherDashboard(req.user);
    return res.status(200).json({ success: true, data });
  }

  static async getAdminDashboard(req: CustomRequestInterface, res: Response) {
    const data = await dashboardServices.getAdminDashboard(parseAdminRange(req.query.range));
    return res.status(200).json({ success: true, data });
  }
}



