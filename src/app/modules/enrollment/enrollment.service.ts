import status from "http-status";
import { Prisma } from "../../../../generated/prisma/client";
import type { EnrollmentStatus } from "../../../../generated/prisma/enums";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { createStripeCheckoutSession } from "../../lib/stripe";
import AppError from "../../utils/appError";
import type {
	TCreateEnrollmentPayload,
	TUpdateEnrollmentStatusPayload,
} from "./enrollment.schema";

/** Pending enrollments older than this are cancelled and their seat is released. */
export const PENDING_EXPIRY_MS = 30 * 60 * 1000;

const enrollmentBaseSelect = {
	id: true,
	studentId: true,
	courseId: true,
	amount: true,
	status: true,
	transactionId: true,
	valId: true,
	paidAt: true,
	createdAt: true,
	updatedAt: true,
} satisfies Prisma.EnrollmentSelect;

const myEnrollmentSelect = {
	...enrollmentBaseSelect,
	course: {
		select: {
			id: true,
			title: true,
			imageUrl: true,
			category: true,
			startDate: true,
			instructor: { select: { id: true, name: true } },
		},
	},
} satisfies Prisma.EnrollmentSelect;

const instructorEnrollmentSelect = {
	...enrollmentBaseSelect,
	student: {
		select: { id: true, name: true, email: true, avatarUrl: true },
	},
	course: {
		select: { id: true, title: true, instructorId: true },
	},
} satisfies Prisma.EnrollmentSelect;

/**
 * Atomically reserves one seat: the UPDATE only matches while
 * `seats_taken < capacity`, so two concurrent requests can never take the same
 * last seat (the database decides the winner).
 */
const reserveSeat = async (tx: Prisma.TransactionClient, courseId: string) => {
	const reserved = await tx.course.updateMany({
		where: {
			id: courseId,
			seatsTaken: { lt: tx.course.fields.capacity },
		},
		data: { seatsTaken: { increment: 1 } },
	});

	if (reserved.count === 0) {
		throw new AppError(status.CONFLICT, "No seats left for this course");
	}
};

/** Releases one seat, never going below zero. Must run inside a transaction. */
const releaseSeat = async (tx: Prisma.TransactionClient, courseId: string) => {
	await tx.course.updateMany({
		where: { id: courseId, seatsTaken: { gt: 0 } },
		data: { seatsTaken: { decrement: 1 } },
	});
};

/**
 * Lazy expiry: cancels pending enrollments older than 30 minutes and releases
 * their seats. Called on enroll / list / payment requests (no setInterval — the
 * backend is serverless). The conditional PENDING -> CANCELLED update makes the
 * seat release happen at most once even if two requests run at the same time.
 */
const expirePendingEnrollments = async () => {
	const cutoff = new Date(Date.now() - PENDING_EXPIRY_MS);

	const stale = await prisma.enrollment.findMany({
		where: { status: "PENDING", createdAt: { lte: cutoff } },
		select: { id: true, courseId: true },
		take: 100,
	});

	for (const enrollment of stale) {
		await prisma.$transaction(async (tx) => {
			const cancelled = await tx.enrollment.updateMany({
				where: { id: enrollment.id, status: "PENDING" },
				data: { status: "CANCELLED" },
			});

			if (cancelled.count === 1) {
				await releaseSeat(tx, enrollment.courseId);
			}
		});
	}
};

/**
 * Cancels a PENDING enrollment and releases its seat once. When `studentId` is
 * given, only the student's own enrollment is accepted. Safe to call twice:
 * an already cancelled enrollment is returned unchanged.
 */
const cancelPendingEnrollment = async (
	enrollmentId: string,
	studentId?: string,
) => {
	const enrollment = await prisma.enrollment.findUnique({
		where: { id: enrollmentId },
		select: { id: true, courseId: true, studentId: true, status: true },
	});

	if (!enrollment || (studentId && enrollment.studentId !== studentId)) {
		throw new AppError(status.NOT_FOUND, "Enrollment not found");
	}

	if (enrollment.status === "CANCELLED") {
		return { id: enrollment.id, status: enrollment.status };
	}

	if (enrollment.status !== "PENDING") {
		throw new AppError(
			status.BAD_REQUEST,
			"Only pending enrollments can be cancelled here",
		);
	}

	await prisma.$transaction(async (tx) => {
		const cancelled = await tx.enrollment.updateMany({
			where: { id: enrollment.id, status: "PENDING" },
			data: { status: "CANCELLED" },
		});

		if (cancelled.count === 1) {
			await releaseSeat(tx, enrollment.courseId);
		}
	});

	return { id: enrollment.id, status: "CANCELLED" as EnrollmentStatus };
};

/**
 * POST /enrollments — student enrolls in a course:
 *  1. lazy-expire stale pending enrollments
 *  2. reserve a seat atomically + create a PENDING enrollment (price from DB)
 *  3. create a Stripe one-time Checkout Session and store its id
 * If step 3 fails, the reserved seat is released again.
 */
const createEnrollment = async (
	student: Express.User,
	payload: TCreateEnrollmentPayload,
) => {
	await expirePendingEnrollments();

	const course = await prisma.course.findUnique({
		where: { id: payload.courseId },
		select: { id: true, title: true, price: true },
	});

	if (!course) {
		throw new AppError(status.NOT_FOUND, "Course not found");
	}

	const existing = await prisma.enrollment.findFirst({
		where: {
			studentId: student.id,
			courseId: course.id,
			status: { not: "CANCELLED" },
		},
		select: { id: true },
	});

	if (existing) {
		throw new AppError(
			status.CONFLICT,
			"You already have an active enrollment for this course",
		);
	}

	let enrollmentId: string;

	try {
		const created = await prisma.$transaction(async (tx) => {
			await reserveSeat(tx, course.id);

			return tx.enrollment.create({
				data: {
					studentId: student.id,
					courseId: course.id,
					amount: course.price,
					status: "PENDING",
				},
				select: { id: true },
			});
		});

		enrollmentId = created.id;
	} catch (error) {
		// the partial unique index is the last line of defence for duplicates
		if (
			error instanceof Prisma.PrismaClientKnownRequestError &&
			error.code === "P2002"
		) {
			throw new AppError(
				status.CONFLICT,
				"You already have an active enrollment for this course",
			);
		}
		throw error;
	}

	try {
		const session = await createStripeCheckoutSession({
			enrollmentId,
			studentId: student.id,
			courseId: course.id,
			customerEmail: student.email,
			courseTitle: course.title,
			amount: Number(course.price),
			successUrl: `${config.frontend_url}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
			cancelUrl: `${config.frontend_url}/payment/cancel?enrollment_id=${enrollmentId}`,
		});

		if (!session.url) {
			throw new AppError(
				status.BAD_GATEWAY,
				"Stripe did not return a checkout URL",
			);
		}

		const enrollment = await prisma.enrollment.update({
			where: { id: enrollmentId },
			data: { transactionId: session.id },
			select: myEnrollmentSelect,
		});

		return { enrollment, paymentUrl: session.url };
	} catch (error) {
		// payment could not be started — give the reserved seat back
		await cancelPendingEnrollment(enrollmentId).catch(() => {});

		if (error instanceof AppError) {
			throw error;
		}

		console.log("Stripe checkout session could not be created", error);
		throw new AppError(
			status.BAD_GATEWAY,
			"Could not start the payment. Please try again.",
		);
	}
};

/** GET /enrollments/mine — the student's own enrollment history. */
const getMyEnrollments = async (studentId: string) => {
	await expirePendingEnrollments();

	return await prisma.enrollment.findMany({
		where: { studentId },
		select: myEnrollmentSelect,
		orderBy: { createdAt: "desc" },
	});
};

/** GET /enrollments/instructor — enrollments for the instructor's own courses. */
const getInstructorEnrollments = async (instructorId: string) => {
	await expirePendingEnrollments();

	return await prisma.enrollment.findMany({
		where: { course: { instructorId } },
		select: instructorEnrollmentSelect,
		orderBy: { createdAt: "desc" },
	});
};

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
	PAID: ["APPROVED"],
	APPROVED: ["COMPLETED"],
	PENDING: ["CANCELLED"],
};

/**
 * PATCH /enrollments/:id/status — owner instructor only.
 *   PAID -> APPROVED -> COMPLETED, or CANCELLED from PENDING / PAID / APPROVED.
 * Cancelling releases the seat exactly once.
 */
const updateEnrollmentStatus = async (
	instructorId: string,
	enrollmentId: string,
	payload: TUpdateEnrollmentStatusPayload,
) => {
	await expirePendingEnrollments();

	const enrollment = await prisma.enrollment.findUnique({
		where: { id: enrollmentId },
		select: {
			id: true,
			courseId: true,
			status: true,
			course: { select: { instructorId: true } },
		},
	});

	if (!enrollment) {
		throw new AppError(status.NOT_FOUND, "Enrollment not found");
	}

	if (enrollment.course.instructorId !== instructorId) {
		throw new AppError(
			status.FORBIDDEN,
			"You can only manage enrollments for your own courses",
		);
	}

	const current = enrollment.status;
	const next = payload.status;

	const canCancel =
		next === "CANCELLED" && ["PENDING", "PAID", "APPROVED"].includes(current);
	const canMoveForward = ALLOWED_TRANSITIONS[current]?.includes(next) ?? false;

	if (!canCancel && !canMoveForward) {
		throw new AppError(
			status.BAD_REQUEST,
			`Cannot change enrollment status from ${current} to ${next}`,
		);
	}

	if (next === "CANCELLED") {
		await prisma.$transaction(async (tx) => {
			const changed = await tx.enrollment.updateMany({
				where: { id: enrollment.id, status: current },
				data: { status: "CANCELLED" },
			});

			if (changed.count === 1) {
				await releaseSeat(tx, enrollment.courseId);
			} else {
				throw new AppError(
					status.CONFLICT,
					"Enrollment status changed, please refresh",
				);
			}
		});
	} else {
		const changed = await prisma.enrollment.updateMany({
			where: { id: enrollment.id, status: current },
			data: { status: next },
		});

		if (changed.count === 0) {
			throw new AppError(
				status.CONFLICT,
				"Enrollment status changed, please refresh",
			);
		}
	}

	return await prisma.enrollment.findUniqueOrThrow({
		where: { id: enrollment.id },
		select: instructorEnrollmentSelect,
	});
};

export const EnrollmentService = {
	createEnrollment,
	getMyEnrollments,
	getInstructorEnrollments,
	updateEnrollmentStatus,
};

export { expirePendingEnrollments, cancelPendingEnrollment };
