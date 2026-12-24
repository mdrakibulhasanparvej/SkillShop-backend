import z from "zod";

export const createEnrollmentSchema = z.object(
	{
		courseId: z.uuid("Invalid course id"),
	},
	"Please provide a valid object",
);

/**
 * Only these transitions are allowed:
 *   PAID -> APPROVED, APPROVED -> COMPLETED, and any non-final status -> CANCELLED.
 */
export const updateEnrollmentStatusSchema = z.object(
	{
		status: z.enum(["APPROVED", "COMPLETED", "CANCELLED"], {
			error: "Status must be APPROVED, COMPLETED or CANCELLED",
		}),
	},
	"Please provide a valid object",
);

export type TCreateEnrollmentPayload = z.infer<typeof createEnrollmentSchema>;
export type TUpdateEnrollmentStatusPayload = z.infer<
	typeof updateEnrollmentStatusSchema
>;
