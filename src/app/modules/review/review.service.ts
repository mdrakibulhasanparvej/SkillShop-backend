import status from "http-status";
import { Prisma } from "../../../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import AppError from "../../utils/appError";
import type {
	TCreateReviewPayload,
	TUpdateReviewPayload,
} from "./review.schema";

const reviewSelect = {
	id: true,
	studentId: true,
	courseId: true,
	rating: true,
	comment: true,
	createdAt: true,
	updatedAt: true,
	student: { select: { id: true, name: true, avatarUrl: true } },
} satisfies Prisma.ReviewSelect;

const myReviewSelect = {
	...reviewSelect,
	course: { select: { id: true, title: true, imageUrl: true } },
} satisfies Prisma.ReviewSelect;

/** Public: all reviews of one course (newest first). */
const listByCourse = async (courseId: string) => {
	const course = await prisma.course.findUnique({
		where: { id: courseId },
		select: { id: true },
	});

	if (!course) {
		throw new AppError(status.NOT_FOUND, "Course not found");
	}

	return await prisma.review.findMany({
		where: { courseId },
		select: reviewSelect,
		orderBy: { createdAt: "desc" },
	});
};

/** Student's own reviews (for the student dashboard). */
const listMine = async (studentId: string) => {
	return await prisma.review.findMany({
		where: { studentId },
		select: myReviewSelect,
		orderBy: { createdAt: "desc" },
	});
};

/**
 * A student can review a course only once, and only after their enrollment is
 * APPROVED or COMPLETED.
 */
const createReview = async (
	studentId: string,
	courseId: string,
	payload: TCreateReviewPayload,
) => {
	const course = await prisma.course.findUnique({
		where: { id: courseId },
		select: { id: true },
	});

	if (!course) {
		throw new AppError(status.NOT_FOUND, "Course not found");
	}

	const enrollment = await prisma.enrollment.findFirst({
		where: {
			studentId,
			courseId,
			status: { in: ["APPROVED", "COMPLETED"] },
		},
		select: { id: true },
	});

	if (!enrollment) {
		throw new AppError(
			status.FORBIDDEN,
			"You can review a course only after your enrollment is approved or completed",
		);
	}

	const existing = await prisma.review.findUnique({
		where: { studentId_courseId: { studentId, courseId } },
		select: { id: true },
	});

	if (existing) {
		throw new AppError(
			status.CONFLICT,
			"You have already reviewed this course",
		);
	}

	try {
		return await prisma.review.create({
			data: {
				studentId,
				courseId,
				rating: payload.rating,
				comment: payload.comment,
			},
			select: reviewSelect,
		});
	} catch (error) {
		if (
			error instanceof Prisma.PrismaClientKnownRequestError &&
			error.code === "P2002"
		) {
			throw new AppError(
				status.CONFLICT,
				"You have already reviewed this course",
			);
		}
		throw error;
	}
};

/** Owner only: edit rating / comment. */
const updateReview = async (
	studentId: string,
	reviewId: string,
	payload: TUpdateReviewPayload,
) => {
	const review = await prisma.review.findUnique({
		where: { id: reviewId },
		select: { id: true, studentId: true },
	});

	if (!review) {
		throw new AppError(status.NOT_FOUND, "Review not found");
	}

	if (review.studentId !== studentId) {
		throw new AppError(status.FORBIDDEN, "You can only edit your own review");
	}

	const data: Prisma.ReviewUpdateInput = {};
	if (payload.rating !== undefined) data.rating = payload.rating;
	if (payload.comment !== undefined) data.comment = payload.comment;

	return await prisma.review.update({
		where: { id: review.id },
		data,
		select: reviewSelect,
	});
};

/** Owner only: delete. */
const deleteReview = async (studentId: string, reviewId: string) => {
	const review = await prisma.review.findUnique({
		where: { id: reviewId },
		select: { id: true, studentId: true },
	});

	if (!review) {
		throw new AppError(status.NOT_FOUND, "Review not found");
	}

	if (review.studentId !== studentId) {
		throw new AppError(status.FORBIDDEN, "You can only delete your own review");
	}

	await prisma.review.delete({ where: { id: review.id } });

	return { id: review.id };
};

export const ReviewService = {
	listByCourse,
	listMine,
	createReview,
	updateReview,
	deleteReview,
};
