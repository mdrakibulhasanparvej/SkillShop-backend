import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { EnrollmentService } from "./enrollment.service";

const createEnrollment = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await EnrollmentService.createEnrollment(user, req.body);

	sendResponse(res, {
		status: status.CREATED,
		message: "Enrollment created. Continue to payment.",
		data: result,
	});
});

const getMyEnrollments = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await EnrollmentService.getMyEnrollments(user.id);

	sendResponse(res, {
		message: "Enrollments fetched successfully",
		data: result,
	});
});

const getInstructorEnrollments = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await EnrollmentService.getInstructorEnrollments(user.id);

	sendResponse(res, {
		message: "Instructor enrollments fetched successfully",
		data: result,
	});
});

const updateEnrollmentStatus = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await EnrollmentService.updateEnrollmentStatus(
		user.id,
		req.params.id as string,
		req.body,
	);

	sendResponse(res, {
		message: `Enrollment marked as ${result.status.toLowerCase()}`,
		data: result,
	});
});

export const EnrollmentController = {
	createEnrollment,
	getMyEnrollments,
	getInstructorEnrollments,
	updateEnrollmentStatus,
};
