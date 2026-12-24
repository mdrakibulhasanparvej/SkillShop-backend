import z from "zod";

export const verifyPaymentSchema = z.object(
	{
		sessionId: z
			.string("sessionId is required")
			.min(1, "sessionId is required"),
	},
	"Please provide a valid object",
);

export const cancelPaymentSchema = z.object(
	{
		enrollmentId: z.uuid("Invalid enrollment id"),
	},
	"Please provide a valid object",
);

export type TVerifyPaymentPayload = z.infer<typeof verifyPaymentSchema>;
export type TCancelPaymentPayload = z.infer<typeof cancelPaymentSchema>;
