import status from "http-status";
import { cloudinary } from "../../lib/cloudinary";
import { prisma } from "../../lib/prisma";
import AppError from "../../utils/appError";
import { comparePassword, hashPassword } from "../../utils/hashPassword";
import uploadImage from "../../utils/uploadImage";
import type {
	TChangePasswordPayload,
	TUpdateProfilePayload,
} from "./user.schema";

const getMyProfile = async (userId: string) => {
	const userProfile = await prisma.user.findUnique({
		where: { id: userId },
		omit: { passwordHash: true },
	});

	if (!userProfile) {
		throw new AppError(status.NOT_FOUND, "User profile not found");
	}

	return userProfile;
};

const updateProfile = async (
	user: Express.User,
	payload: TUpdateProfilePayload,
) => {
	const { name, email } = payload;

	if (email && email !== user.email) {
		const isEmailTaken = await prisma.user.findUnique({
			where: { email },
		});

		if (isEmailTaken) {
			throw new AppError(status.CONFLICT, "This email is already in use");
		}
	}

	const updatedUser = await prisma.user.update({
		where: { id: user.id },
		data: {
			...(name ? { name } : {}),
			...(email ? { email } : {}),
		},
		omit: { passwordHash: true },
	});

	return updatedUser;
};

const changePassword = async (
	user: Express.User,
	payload: TChangePasswordPayload,
) => {
	const { current_password, new_password } = payload;

	const existingUser = await prisma.user.findUnique({
		where: { id: user.id },
	});

	if (!existingUser) {
		throw new AppError(status.NOT_FOUND, "User not found");
	}

	if (!existingUser.passwordHash) {
		throw new AppError(
			status.BAD_REQUEST,
			"No password is set for this account",
		);
	}

	const isCurrentPasswordValid = await comparePassword(
		current_password,
		existingUser.passwordHash,
	);

	if (!isCurrentPasswordValid) {
		throw new AppError(status.UNAUTHORIZED, "Current password is incorrect");
	}

	const hashedPassword = await hashPassword(new_password);

	await prisma.user.update({
		where: { id: user.id },
		data: { passwordHash: hashedPassword },
	});

	return true;
};

const updateAvatar = async (
	user: Express.User,
	avatar: Express.Multer.File,
) => {
	const existingUser = await prisma.user.findUnique({
		where: { id: user.id },
	});

	if (!existingUser) {
		throw new AppError(status.NOT_FOUND, "User not found");
	}

	const avatarDetails = await uploadImage(avatar.buffer, {
		folder: "profile/avatar",
	});

	if (!avatarDetails) {
		throw new AppError(status.BAD_REQUEST, "Avatar file is required");
	}

	await prisma.user.update({
		where: { id: user.id },
		data: {
			avatarUrl: avatarDetails.secure_url,
			avatarPublicId: avatarDetails.public_id,
		},
	});

	if (existingUser.avatarPublicId) {
		await cloudinary.uploader.destroy(existingUser.avatarPublicId);
	}

	return avatarDetails.secure_url;
};

export const UserService = {
	getMyProfile,
	updateProfile,
	changePassword,
	updateAvatar,
};
