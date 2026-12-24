import z from "zod";

export const ROLE_VALUES = ["ADMIN", "STUDENT", "INSTRUCTOR"] as const;

/** Query string of GET /admin/users — every filter and page is server-side. */
export const listUsersQuerySchema = z.object({
	search: z.string().trim().optional(),
	role: z.enum(ROLE_VALUES).optional(),
	isBlocked: z.enum(["true", "false"]).optional(),
	page: z.coerce.number().int().min(1).optional(),
	limit: z.coerce.number().int().min(1).max(50).optional(),
});

/** Body of PATCH /admin/users/:id — role and/or block flag, at least one. */
export const updateUserSchema = z
	.object(
		{
			role: z.enum(ROLE_VALUES).optional(),
			isBlocked: z.boolean().optional(),
		},
		"Please provide a valid object",
	)
	.refine(
		(payload) => payload.role !== undefined || payload.isBlocked !== undefined,
		{
			message: "Provide role or isBlocked to update",
		},
	);

/** Query string of GET /admin/payments. */
export const listPaymentsQuerySchema = z.object({
	status: z
		.enum(["PENDING", "PAID", "APPROVED", "COMPLETED", "CANCELLED"])
		.optional(),
	page: z.coerce.number().int().min(1).optional().default(1),
	limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export type TListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type TUpdateUserPayload = z.infer<typeof updateUserSchema>;
export type TListPaymentsQuery = z.infer<typeof listPaymentsQuerySchema>;
