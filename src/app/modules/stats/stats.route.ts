import { Router } from "express";
import { Role } from "../../../../generated/prisma/enums";
import auth from "../../middlewares/auth";
import { StatsController } from "./stats.controller";

const router = Router();

router.get("/student", auth(Role.STUDENT), StatsController.getStudentStats);

router.get(
	"/instructor",
	auth(Role.INSTRUCTOR),
	StatsController.getInstructorStats,
);

router.get("/admin", auth(Role.ADMIN), StatsController.getAdminStats);

export const StatsRoutes = router;
