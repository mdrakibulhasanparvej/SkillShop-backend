import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { CourseService } from "./course.service";

const listCourses = catchAsync(async (req, res) => {
	const result = await CourseService.listCourses(req.query);

	sendResponse(res, {
		message: "Courses fetched successfully",
		data: result.data,
		meta: result.meta,
	});
});

const getCourseById = catchAsync(async (req, res) => {
	const result = await CourseService.getCourseById(req.params.id as string);

	sendResponse(res, {
		message: "Course fetched successfully",
		data: result,
	});
});

const getMyCourses = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await CourseService.getMyCourses(user.id);

	sendResponse(res, {
		message: "Your courses fetched successfully",
		data: result,
	});
});

const createCourse = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await CourseService.createCourse(user.id, req.body);

	sendResponse(res, {
		status: status.CREATED,
		message: "Course created successfully",
		data: result,
	});
});

const updateCourse = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await CourseService.updateCourse(
		user.id,
		req.params.id as string,
		req.body,
	);

	sendResponse(res, {
		message: "Course updated successfully",
		data: result,
	});
});

const deleteCourse = catchAsync(async (req, res) => {
	const user = req.user as Express.User;

	const result = await CourseService.deleteCourse(
		user.id,
		req.params.id as string,
	);

	sendResponse(res, {
		message: "Course deleted successfully",
		data: result,
	});
});

export const CourseController = {
	listCourses,
	getCourseById,
	getMyCourses,
	createCourse,
	updateCourse,
	deleteCourse,
};
