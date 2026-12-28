import express from "express";
import bodyParser from "body-parser";

import healthRoutes from "./healthRoutes";
import authRoutes from "./authRoutes";
import publicRoutes from "./publicRoutes";
import searchRoutes from "./searchRoutes";
import userRoutes from "./userRoutes";
import categoryRoutes from "./categoryRoutes";
import courseRoutes from "./courseRoutes";
import courseStaffRoutes from "./courseStaffRoutes";
import sectionRoutes from "./sectionRoutes";
import lessonRoutes from "./lessonRoutes";
import orderRoutes from "./orderRoutes";
import enrollmentRoutes from "./enrollmentRoutes";
import reviewRoutes from "./reviewRoutes";
import progressRoutes from "./progressRoutes";
import bookmarkRoutes from "./bookmarkRoutes";
import noteRoutes from "./noteRoutes";
import notificationRoutes from "./notificationRoutes";
import certificateRoutes from "./certificateRoutes";
import quizRoutes from "./quizRoutes";
import dashboardRoutes from "./dashboardRoutes";
import instructorApplicationRoutes from "./instructorApplicationRoutes";

const router = express.Router();

router.use(bodyParser.urlencoded({ extended: true }));
router.use(bodyParser.json());

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
// Anonymous reads first: nothing here should ever fall through to a
// resource router mounted at "/" below.
router.use("/", publicRoutes);
router.use("/", searchRoutes);
router.use("/user", userRoutes);
router.use("/category", categoryRoutes);
router.use("/course", courseRoutes);
router.use("/", courseStaffRoutes);
router.use("/", sectionRoutes);
router.use("/", lessonRoutes);
router.use("/", orderRoutes);
router.use("/", enrollmentRoutes);
router.use("/", reviewRoutes);
router.use("/", progressRoutes);
router.use("/", bookmarkRoutes);
router.use("/", noteRoutes);
router.use("/", notificationRoutes);
router.use("/", certificateRoutes);
router.use("/", quizRoutes);
router.use("/", dashboardRoutes);
router.use("/", instructorApplicationRoutes);

export default router;
