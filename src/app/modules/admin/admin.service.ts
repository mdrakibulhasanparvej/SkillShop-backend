import status from "http-status";
import type { Prisma } from "../../../../generated/prisma/client";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import AppError from "../../utils/appError";
import {
	listPaymentsQuerySchema,
	listUsersQuerySchema,
	type TUpdateUserPayload,
} from "./admin.schema";

const DEFAULT_PAGE_LIMIT = 10;
const DEFAULT_PROTECTED_ADMIN_EMAIL = "admin@skillshop.dev";

/**
 * The seeded admin must always stay an active admin so the platform can never
 * be locked out. Kept out of the update path (block / demote are refused).
 */
const PROTECTED_ADMIN_EMAILS = [
	config.admin_email,
	DEFAULT_PROTECTED_ADMIN_EMAIL,
]
	.filter(
		(value): value is string => typeof value === "string" && value.length > 0,
	)
	.map((value) => value.toLowerCase());

const isProtectedAdmin = (email: string) =>
	PROTECTED_ADMIN_EMAILS.includes(email.toLowerCase());

/** Columns safe to return to the admin UI (never passwordHash / googleId). */
const adminUserSelect = {
	id: true,
	name: true,
	email: true,
	avatarUrl: true,
	role: true,
	provider: true,
	isBlocked: true,
	isVerified: true,
	lastLoginAt: true,
	createdAt: true,
} satisfies Prisma.UserSelect;

/**
 * Server-side search + filter + pagination over all users.
 * `isSelf` / `isProtected` let the UI disable actions the server refuses.
 */
const listUsers = async (actor: Express.User, rawQuery: unknown) => {
	const parsed = listUsersQuerySchema.safeParse(rawQuery);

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

	const {
		search,
		role,
		isBlocked,
		page = 1,
		limit = DEFAULT_PAGE_LIMIT,
	} = parsed.data;

	const filters: Prisma.UserWhereInput[] = [];

	if (search) {
		filters.push({
			OR: [
				{ name: { contains: search, mode: "insensitive" } },
				{ email: { contains: search, mode: "insensitive" } },
			],
		});
	}

	if (role) {
		filters.push({ role });
	}

	if (isBlocked !== undefined) {
		filters.push({ isBlocked: isBlocked === "true" });
	}

	const where: Prisma.UserWhereInput =
		filters.length > 0 ? { AND: filters } : {};

	const [users, total] = await Promise.all([
		prisma.user.findMany({
			where,
			select: adminUserSelect,
			orderBy: { createdAt: "desc" },
			skip: (page - 1) * limit,
			take: limit,
		}),
		prisma.user.count({ where }),
	]);

	return {
		data: users.map((user) => ({
			...user,
			isSelf: user.id === actor.id,
			isProtected: isProtectedAdmin(user.email),
		})),
		meta: {
			page,
			limit,
			dataCount: total,
			totalPages: Math.ceil(total / limit) || 1,
		},
	};
};

/**
 * Change a user's role and/or block status. `auth()` re-reads the user from the
 * database on every request, so a block or role change applies to existing
 * sessions on their next call (no re-login needed).
 */
const updateUser = async (
	actor: Express.User,
	userId: string,
	payload: TUpdateUserPayload,
) => {
	const target = await prisma.user.findUnique({
		where: { id: userId },
		select: adminUserSelect,
	});

	if (!target) {
		throw new AppError(status.NOT_FOUND, "User not found");
	}

	const isSelf = target.id === actor.id;
	const isProtected = isProtectedAdmin(target.email);

	if (payload.isBlocked === true && (isSelf || isProtected)) {
		throw new AppError(
			status.FORBIDDEN,
			isProtected
				? "The seeded admin account cannot be blocked"
				: "You cannot block your own account",
		);
	}

	if (
		payload.role !== undefined &&
		payload.role !== "ADMIN" &&
		(isSelf || isProtected)
	) {
		throw new AppError(
			status.FORBIDDEN,
			isProtected
				? "The seeded admin account cannot be demoted"
				: "You cannot demote your own admin account",
		);
	}

	const data: Prisma.UserUpdateInput = {};

	if (payload.role !== undefined && payload.role !== target.role) {
		data.role = payload.role;
	}

	if (
		payload.isBlocked !== undefined &&
		payload.isBlocked !== target.isBlocked
	) {
		data.isBlocked = payload.isBlocked;
	}

	if (Object.keys(data).length === 0) {
		return { ...target, isSelf, isProtected };
	}

	const updated = await prisma.user.update({
		where: { id: target.id },
		data,
		select: adminUserSelect,
	});

	return { ...updated, isSelf, isProtected };
};

/** Payment / enrollment columns shown in the admin payments table. */
const adminPaymentSelect = {
	id: true,
	amount: true,
	status: true,
	transactionId: true,
	valId: true,
	paidAt: true,
	createdAt: true,
	student: { select: { id: true, name: true, email: true } },
	course: { select: { id: true, title: true } },
} satisfies Prisma.EnrollmentSelect;

/** GET /admin/payments — every payment attempt (enrollment) on the platform. */
const listPayments = async (rawQuery: unknown) => {
	const parsed = listPaymentsQuerySchema.safeParse(rawQuery);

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

	const { status: paymentStatus, page, limit } = parsed.data;
	const where: Prisma.EnrollmentWhereInput = paymentStatus
		? { status: paymentStatus }
		: {};

	const [payments, total] = await Promise.all([
		prisma.enrollment.findMany({
			where,
			select: adminPaymentSelect,
			orderBy: { createdAt: "desc" },
			skip: (page - 1) * limit,
			take: limit,
		}),
		prisma.enrollment.count({ where }),
	]);

	return {
		data: payments,
		meta: {
			page,
			limit,
			dataCount: total,
			totalPages: Math.ceil(total / limit) || 1,
		},
	};
};

export const AdminService = {
	listUsers,
	updateUser,
	listPayments,
};
