import { catchAsync } from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { StatsService } from "./stats.service";

const getStudentStats = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await StatsService.getStudentStats(user.id);

	sendResponse(res, {
		message: "Student stats fetched successfully",
		data: result,
	});
});

const getInstructorStats = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await StatsService.getInstructorStats(user.id);

	sendResponse(res, {
		message: "Instructor stats fetched successfully",
		data: result,
	});
});

const getAdminStats = catchAsync(async (_, res) => {
	const result = await StatsService.getAdminStats();

	sendResponse(res, {
		message: "Admin stats fetched successfully",
		data: result,
	});
});

export const StatsController = {
	getStudentStats,
	getInstructorStats,
	getAdminStats,
};
