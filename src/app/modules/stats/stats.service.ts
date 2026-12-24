import type { EnrollmentStatus } from "../../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";

const ALL_STATUSES: EnrollmentStatus[] = [
	"PENDING",
	"PAID",
	"APPROVED",
	"COMPLETED",
	"CANCELLED",
];

/** Statuses that count as money actually collected (paid, approved, completed). */
const PAID_STATUSES: EnrollmentStatus[] = ["PAID", "APPROVED", "COMPLETED"];

const toStatusCounts = (rows: { status: EnrollmentStatus }[]) => {
	const counts = new Map<EnrollmentStatus, number>(
		ALL_STATUSES.map((status) => [status, 0]),
	);

	for (const row of rows) {
		counts.set(row.status, (counts.get(row.status) ?? 0) + 1);
	}

	return ALL_STATUSES.map((status) => ({
		status,
		count: counts.get(status) ?? 0,
	}));
};

const sumRevenue = (rows: { status: EnrollmentStatus; amount: unknown }[]) => {
	const total = rows
		.filter((row) => PAID_STATUSES.includes(row.status))
		.reduce((sum, row) => sum + Number(row.amount), 0);

	return Number(total.toFixed(2));
};

/** Student stats: enrollment counts by status + number of reviews written. */
const getStudentStats = async (studentId: string) => {
	const [enrollments, reviews] = await Promise.all([
		prisma.enrollment.findMany({
			where: { studentId },
			select: { status: true },
		}),
		prisma.review.count({ where: { studentId } }),
	]);

	const byStatus = toStatusCounts(enrollments);
	const countOf = (status: EnrollmentStatus) =>
		byStatus.find((item) => item.status === status)?.count ?? 0;

	return {
		totals: {
			enrollments: enrollments.length,
			approved: countOf("APPROVED"),
			completed: countOf("COMPLETED"),
			reviews,
		},
		byStatus,
	};
};

/** Instructor stats: only their own courses and enrollments. */
const getInstructorStats = async (instructorId: string) => {
	const [courses, enrollments] = await Promise.all([
		prisma.course.count({ where: { instructorId } }),
		prisma.enrollment.findMany({
			where: { course: { instructorId } },
			select: { status: true, amount: true, studentId: true },
		}),
	]);

	return {
		totals: {
			courses,
			students: new Set(enrollments.map((item) => item.studentId)).size,
			revenue: sumRevenue(enrollments),
			pendingApprovals: enrollments.filter((item) => item.status === "PAID")
				.length,
		},
		byStatus: toStatusCounts(enrollments),
	};
};

/** Platform-wide stats for the admin dashboard. */
const getAdminStats = async () => {
	const [users, courses, enrollments] = await Promise.all([
		prisma.user.count(),
		prisma.course.count(),
		prisma.enrollment.findMany({ select: { status: true, amount: true } }),
	]);

	return {
		totals: {
			users,
			courses,
			enrollments: enrollments.length,
			revenue: sumRevenue(enrollments),
		},
		byStatus: toStatusCounts(enrollments),
	};
};

export const StatsService = {
	getStudentStats,
	getInstructorStats,
	getAdminStats,
};
