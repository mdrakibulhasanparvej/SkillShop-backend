import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { ReviewService } from "./review.service";

const listByCourse = catchAsync(async (req, res) => {
	const result = await ReviewService.listByCourse(
		req.params.courseId as string,
	);

	sendResponse(res, {
		message: "Reviews fetched successfully",
		data: result,
	});
});

const listMine = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await ReviewService.listMine(user.id);

	sendResponse(res, {
		message: "Your reviews fetched successfully",
		data: result,
	});
});

const createReview = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await ReviewService.createReview(
		user.id,
		req.params.courseId as string,
		req.body,
	);

	sendResponse(res, {
		status: status.CREATED,
		message: "Review created successfully",
		data: result,
	});
});

const updateReview = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await ReviewService.updateReview(
		user.id,
		req.params.id as string,
		req.body,
	);

	sendResponse(res, {
		message: "Review updated successfully",
		data: result,
	});
});

const deleteReview = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await ReviewService.deleteReview(
		user.id,
		req.params.id as string,
	);

	sendResponse(res, {
		message: "Review deleted successfully",
		data: result,
	});
});

export const ReviewController = {
	listByCourse,
	listMine,
	createReview,
	updateReview,
	deleteReview,
};
