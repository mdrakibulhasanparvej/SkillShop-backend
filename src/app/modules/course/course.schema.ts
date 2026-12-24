import z from "zod";
import { multerFileSchema } from "../../lib/multer";

/** Fixed SkillShop categories (shared with the frontend and the seed script). */
export const COURSE_CATEGORIES = [
	"Web Development",
	"Design",
	"Data Science",
	"Marketing",
	"Business",
] as const;

export const COURSE_SORTS = [
	"newest",
	"price_asc",
	"price_desc",
	"start_date",
] as const;

const courseFields = {
	title: z
		.string("Title is required")
		.trim()
		.min(3, "Title must be at least 3 characters")
		.max(150, "Title can't be more than 150 characters"),
	description: z
		.string("Description is required")
		.trim()
		.min(10, "Description must be at least 10 characters")
		.max(5000, "Description can't be more than 5000 characters"),
	category: z.enum(COURSE_CATEGORIES, {
		error: "Category must be one of the fixed SkillShop categories",
	}),
	price: z.coerce
		.number("Price must be a number")
		.positive("Price must be greater than 0")
		.max(100000, "Price is too high"),
	capacity: z.coerce
		.number("Capacity must be a number")
		.int("Capacity must be a whole number")
		.min(1, "Capacity must be at least 1")
		.max(1000, "Capacity can't be more than 1000"),
	startDate: z.coerce.date("Start date must be a valid date"),
	image: multerFileSchema.optional().nullable(),
};

export const createCourseSchema = z.object(courseFields, {
	message: "Please provide a valid object",
});

// PATCH is a partial update, but at least one field must be present.
export const updateCourseSchema = z
	.object(
		{
			title: courseFields.title.optional(),
			description: courseFields.description.optional(),
			category: courseFields.category.optional(),
			price: courseFields.price.optional(),
			capacity: courseFields.capacity.optional(),
			startDate: courseFields.startDate.optional(),
			image: courseFields.image,
		},
		"Please provide a valid object",
	)
	.refine(
		(payload) =>
			Object.values(payload).some(
				(value) => value !== undefined && value !== null,
			),
		{ message: "Provide at least one field to update" },
	);

/** Query string of GET /courses — all filtering, sorting and paging is server-side. */
export const listCoursesQuerySchema = z.object({
	search: z.string().trim().optional(),
	category: z.enum(COURSE_CATEGORIES).optional(),
	sort: z.enum(COURSE_SORTS).optional().default("newest"),
	page: z.coerce.number().int().min(1).optional().default(1),
	limit: z.coerce.number().int().min(1).max(50).optional().default(9),
});

export type TCreateCoursePayload = z.infer<typeof createCourseSchema>;
export type TUpdateCoursePayload = z.infer<typeof updateCourseSchema>;
export type TListCoursesQuery = z.infer<typeof listCoursesQuerySchema>;
