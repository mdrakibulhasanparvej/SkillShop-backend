import { Router } from "express";
import { Role } from "../../../../generated/prisma/enums";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { EnrollmentController } from "./enrollment.controller";
import {
	createEnrollmentSchema,
	updateEnrollmentStatusSchema,
} from "./enrollment.schema";

const router = Router();

router.post(
	"/",
	auth(Role.STUDENT),
	validateRequest(createEnrollmentSchema),
	EnrollmentController.createEnrollment,
);

router.get("/mine", auth(Role.STUDENT), EnrollmentController.getMyEnrollments);

router.get(
	"/instructor",
	auth(Role.INSTRUCTOR),
	EnrollmentController.getInstructorEnrollments,
);

router.patch(
	"/:id/status",
	auth(Role.INSTRUCTOR),
	validateRequest(updateEnrollmentStatusSchema),
	EnrollmentController.updateEnrollmentStatus,
);

export const EnrollmentRoutes = router;
