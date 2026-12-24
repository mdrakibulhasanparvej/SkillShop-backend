import status from "http-status";
import type { Prisma } from "../../../../generated/prisma/client";
import { cloudinary } from "../../lib/cloudinary";
import { prisma } from "../../lib/prisma";
import AppError from "../../utils/appError";
import uploadImage from "../../utils/uploadImage";
import {
	listCoursesQuerySchema,
	type TCreateCoursePayload,
	type TUpdateCoursePayload,
} from "./course.schema";

const COURSE_IMAGE_FOLDER = "skillshop/courses";

/** Public course shape — `imagePublicId` never leaves the server. */
const courseSelect = {
	id: true,
	title: true,
	description: true,
	category: true,
	price: true,
	capacity: true,
	seatsTaken: true,
	startDate: true,
	imageUrl: true,
	instructorId: true,
	createdAt: true,
	updatedAt: true,
	instructor: {
		select: { id: true, name: true, avatarUrl: true },
	},
} satisfies Prisma.CourseSelect;

const orderByFor = (
	sort: "newest" | "price_asc" | "price_desc" | "start_date",
): Prisma.CourseOrderByWithRelationInput => {
	switch (sort) {
		case "price_asc":
			return { price: "asc" };
		case "price_desc":
			return { price: "desc" };
		case "start_date":
			return { startDate: "asc" };
		default:
			return { createdAt: "desc" };
	}
};

/** Public catalog: server-side search, category filter, sort and pagination. */
const listCourses = async (rawQuery: unknown) => {
	const parsed = listCoursesQuerySchema.safeParse(rawQuery);

	if (!parsed.success) {
		throw new AppError(
			status.BAD_REQUEST,
			parsed.error.issues
				.map((issue) => {
					const field = issue.path.length > 0 ? issue.path.join(".") : "query";
					return `${field}: ${issue.message}`;
				})
				.join("; "),
		);
	}

	const { search, category, sort, page, limit } = parsed.data;

	const filters: Prisma.CourseWhereInput[] = [];

	if (search) {
		filters.push({
			OR: [
				{ title: { contains: search, mode: "insensitive" } },
				{ description: { contains: search, mode: "insensitive" } },
			],
		});
	}

	if (category) {
		filters.push({ category });
	}

	const where: Prisma.CourseWhereInput =
		filters.length > 0 ? { AND: filters } : {};

	const [courses, total] = await Promise.all([
		prisma.course.findMany({
			where,
			select: courseSelect,
			orderBy: orderByFor(sort),
			skip: (page - 1) * limit,
			take: limit,
		}),
		prisma.course.count({ where }),
	]);

	return {
		data: courses,
		meta: {
			page,
			limit,
			dataCount: total,
			totalPages: Math.ceil(total / limit) || 1,
		},
	};
};

const getCourseById = async (courseId: string) => {
	const course = await prisma.course.findUnique({
		where: { id: courseId },
		select: courseSelect,
	});

	if (!course) {
		throw new AppError(status.NOT_FOUND, "Course not found");
	}

	return course;
};

/** Courses owned by the signed-in instructor (for the instructor dashboard). */
const getMyCourses = async (instructorId: string) => {
	return await prisma.course.findMany({
		where: { instructorId },
		select: courseSelect,
		orderBy: { createdAt: "desc" },
	});
};

const uploadCourseImage = async (
	file: { buffer: Buffer } | null | undefined,
) => {
	if (!file) {
		return null;
	}

	const uploaded = await uploadImage(file.buffer, {
		folder: COURSE_IMAGE_FOLDER,
	});

	if (!uploaded) {
		throw new AppError(
			status.BAD_REQUEST,
			"Course image could not be uploaded",
		);
	}

	return {
		imageUrl: uploaded.secure_url,
		imagePublicId: uploaded.public_id,
	};
};

const destroyCourseImage = async (publicId: string | null) => {
	if (!publicId) {
		return;
	}

	try {
		await cloudinary.uploader.destroy(publicId);
	} catch (error) {
		// best-effort cleanup: a failed Cloudinary delete must not fail the request
		console.log("Course image could not be removed from Cloudinary", error);
	}
};

const createCourse = async (
	instructorId: string,
	payload: TCreateCoursePayload,
) => {
	const image = await uploadCourseImage(payload.image);

	return await prisma.course.create({
		data: {
			title: payload.title,
			description: payload.description,
			category: payload.category,
			price: payload.price,
			capacity: payload.capacity,
			startDate: payload.startDate,
			imageUrl: image?.imageUrl ?? null,
			imagePublicId: image?.imagePublicId ?? null,
			instructor: { connect: { id: instructorId } },
		},
		select: courseSelect,
	});
};

const updateCourse = async (
	instructorId: string,
	courseId: string,
	payload: TUpdateCoursePayload,
) => {
	const course = await prisma.course.findUnique({
		where: { id: courseId },
		select: {
			id: true,
			instructorId: true,
			seatsTaken: true,
			imagePublicId: true,
		},
	});

	if (!course) {
		throw new AppError(status.NOT_FOUND, "Course not found");
	}

	if (course.instructorId !== instructorId) {
		throw new AppError(status.FORBIDDEN, "You can only edit your own courses");
	}

	if (payload.capacity !== undefined && payload.capacity < course.seatsTaken) {
		throw new AppError(
			status.BAD_REQUEST,
			`Capacity cannot be less than seats already taken (${course.seatsTaken})`,
		);
	}

	const image = await uploadCourseImage(payload.image);

	const data: Prisma.CourseUpdateInput = {};

	if (payload.title !== undefined) data.title = payload.title;
	if (payload.description !== undefined) data.description = payload.description;
	if (payload.category !== undefined) data.category = payload.category;
	if (payload.price !== undefined) data.price = payload.price;
	if (payload.capacity !== undefined) data.capacity = payload.capacity;
	if (payload.startDate !== undefined) data.startDate = payload.startDate;
	if (image) {
		data.imageUrl = image.imageUrl;
		data.imagePublicId = image.imagePublicId;
	}

	if (Object.keys(data).length === 0) {
		return await getCourseById(course.id);
	}

	const updated = await prisma.course.update({
		where: { id: course.id },
		data,
		select: courseSelect,
	});

	if (image && course.imagePublicId) {
		await destroyCourseImage(course.imagePublicId);
	}

	return updated;
};

const deleteCourse = async (instructorId: string, courseId: string) => {
	const course = await prisma.course.findUnique({
		where: { id: courseId },
		select: { id: true, title: true, instructorId: true, imagePublicId: true },
	});

	if (!course) {
		throw new AppError(status.NOT_FOUND, "Course not found");
	}

	if (course.instructorId !== instructorId) {
		throw new AppError(
			status.FORBIDDEN,
			"You can only delete your own courses",
		);
	}

	const enrollmentCount = await prisma.enrollment.count({
		where: { courseId: course.id },
	});

	if (enrollmentCount > 0) {
		throw new AppError(
			status.CONFLICT,
			"A course with enrollments cannot be deleted",
		);
	}

	await prisma.course.delete({ where: { id: course.id } });
	await destroyCourseImage(course.imagePublicId);

	return { id: course.id, title: course.title };
};

export const CourseService = {
	listCourses,
	getCourseById,
	getMyCourses,
	createCourse,
	updateCourse,
	deleteCourse,
};
