import { catchAsync } from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { AdminService } from "./admin.service";

const listUsers = catchAsync(async (req, res) => {
	const actor = req.user as Express.User;

	const result = await AdminService.listUsers(actor, req.query);

	sendResponse(res, {
		message: "Users fetched successfully",
		data: result.data,
		meta: result.meta,
	});
});

const updateUser = catchAsync(async (req, res) => {
	const actor = req.user as Express.User;
	const userId = req.params.id as string;

	const result = await AdminService.updateUser(actor, userId, req.body);

	sendResponse(res, {
		message: "User updated successfully",
		data: result,
	});
});

const listPayments = catchAsync(async (req, res) => {
	const result = await AdminService.listPayments(req.query);

	sendResponse(res, {
		message: "Payments fetched successfully",
		data: result.data,
		meta: result.meta,
	});
});

export const AdminController = {
	listUsers,
	updateUser,
	listPayments,
};
