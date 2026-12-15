import { Router } from "express";
import { PublicController } from "../controllers/publicControllers";
import { exceptionHandler } from "../../middleware";

const publicRoutes = Router();

// Anonymous marketing reads for the landing page. No auth: the page must
// render for logged-out visitors, and nothing here is per-user.
publicRoutes.get("/public/stats", exceptionHandler(PublicController.getStats));
publicRoutes.get("/public/instructors", exceptionHandler(PublicController.getInstructors));
publicRoutes.get("/public/testimonials", exceptionHandler(PublicController.getTestimonials));

export default publicRoutes;
