import status from "http-status";
import type { Role } from "../../../generated/prisma/enums";
import config from "../config";
import { prisma } from "../lib/prisma";
import type { RequestUser } from "../types";
import AppError from "../utils/appError";
import { catchAsync } from "../utils/catchAsync";
import { verifyToken } from "../utils/jwt";

declare global {
	namespace Express {
		interface User extends RequestUser {}
		interface Request {
			user?: User;
		}
	}
}

const auth = (...roles: Role[]) => {
	return catchAsync(async (req, _, next) => {
		// cookies win: access_token first, then refresh_token; the Authorization
		// header stays an optional fallback for non-browser clients
		const bearerToken = req.headers.authorization?.startsWith("Bearer ")
			? req.headers.authorization?.split(" ")[1]
			: req.headers.authorization;

		const token =
			req.cookies?.access_token ?? req.cookies?.refresh_token ?? bearerToken;

		if (!token) {
			throw new AppError(
				status.UNAUTHORIZED,
				"You are not logged in. Please log in to access this resource.",
			);
		}

		// a session token may be signed with either secret
		let decodedData = verifyToken(token, config.jwt_access_secret);

		if (!decodedData.success) {
			decodedData = verifyToken(token, config.jwt_refresh_secret);
		}

		if (!decodedData.success || !decodedData.data) {
			throw new AppError(status.UNAUTHORIZED, `${decodedData.message}`);
		}

		// the user is re-read on every request so role changes and blocks apply
		// immediately instead of waiting for the JWT to expire
		const user = await prisma.user.findUnique({
			where: {
				id: decodedData.data.id,
			},
		});

		if (!user) {
			throw new AppError(status.UNAUTHORIZED, "User not found");
		}

		if (user.isBlocked) {
			throw new AppError(
				status.FORBIDDEN,
				"Your account has been blocked. Please contact support.",
			);
		}

		if (!user.isVerified) {
			throw new AppError(
				status.BAD_REQUEST,
				"Your account is not verified. Please verify your account to access this resource.",
			);
		}

		if (roles.length > 0 && !roles.includes(user.role)) {
			throw new AppError(
				status.FORBIDDEN,
				"You are not allowed to access this resource",
			);
		}

		req.user = {
			id: user.id,
			email: user.email,
			role: user.role,
		};
		next();
	});
};

export default auth;
