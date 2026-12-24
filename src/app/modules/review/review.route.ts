import { Router } from "express";
import { Role } from "../../../../generated/prisma/enums";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { ReviewController } from "./review.controller";
import { createReviewSchema, updateReviewSchema } from "./review.schema";

// Mounted at /api/v1 so the review URLs stay RESTful around courses and reviews.
const router = Router();

router.get("/courses/:courseId/reviews", ReviewController.listByCourse);

router.post(
	"/courses/:courseId/reviews",
	auth(Role.STUDENT),
	validateRequest(createReviewSchema),
	ReviewController.createReview,
);

router.get("/reviews/mine", auth(Role.STUDENT), ReviewController.listMine);

router.patch(
	"/reviews/:id",
	auth(Role.STUDENT),
	validateRequest(updateReviewSchema),
	ReviewController.updateReview,
);

router.delete(
	"/reviews/:id",
	auth(Role.STUDENT),
	ReviewController.deleteReview,
);

export const ReviewRoutes = router;
