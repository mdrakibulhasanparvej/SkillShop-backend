import z from "zod";

const reviewFields = {
	rating: z.coerce
		.number("Rating must be a number")
		.int("Rating must be a whole number")
		.min(1, "Rating must be between 1 and 5")
		.max(5, "Rating must be between 1 and 5"),
	comment: z
		.string("Comment is required")
		.trim()
		.min(2, "Comment must be at least 2 characters")
		.max(1000, "Comment can't be more than 1000 characters"),
};

export const createReviewSchema = z.object(reviewFields, {
	message: "Please provide a valid object",
});

export const updateReviewSchema = z
	.object(
		{
			rating: reviewFields.rating.optional(),
			comment: reviewFields.comment.optional(),
		},
		"Please provide a valid object",
	)
	.refine(
		(payload) => payload.rating !== undefined || payload.comment !== undefined,
		{ message: "Provide rating or comment to update" },
	);

export type TCreateReviewPayload = z.infer<typeof createReviewSchema>;
export type TUpdateReviewPayload = z.infer<typeof updateReviewSchema>;
