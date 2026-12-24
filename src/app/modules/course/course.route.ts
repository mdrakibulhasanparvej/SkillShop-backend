import { Router } from "express";
import { Role } from "../../../../generated/prisma/enums";
import upload from "../../lib/multer";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import mergeMulterPayload from "../../utils/mergeMulterPayload";
import { CourseController } from "./course.controller";
import { createCourseSchema, updateCourseSchema } from "./course.schema";

const router = Router();

// Public catalog
router.get("/", CourseController.listCourses);

// Instructor's own courses — declared before "/:id" so it is not treated as an id
router.get(
	"/instructor/mine",
	auth(Role.INSTRUCTOR),
	CourseController.getMyCourses,
);

// Public course details
router.get("/:id", CourseController.getCourseById);

// Instructor-only management (ownership is checked inside the service)
router.post(
	"/",
	auth(Role.INSTRUCTOR),
	upload.single("image"),
	mergeMulterPayload("image"),
	validateRequest(createCourseSchema),
	CourseController.createCourse,
);

router.patch(
	"/:id",
	auth(Role.INSTRUCTOR),
	upload.single("image"),
	mergeMulterPayload("image"),
	validateRequest(updateCourseSchema),
	CourseController.updateCourse,
);

router.delete("/:id", auth(Role.INSTRUCTOR), CourseController.deleteCourse);

export const CourseRoutes = router;
