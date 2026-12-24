import path from "node:path";
import { pathToFileURL } from "node:url";
import { Role } from "../../../generated/prisma/enums";
import config from "../config";
import { prisma } from "../lib/prisma";
import { hashPassword } from "./hashPassword";

/**
 * Deterministic, idempotent demo dataset — run with `npm run seed`.
 *
 * Every row is keyed by a fixed id or a unique natural key, so re-running
 * refreshes the same rows instead of duplicating them.
 *
 * Demo accounts (all verified):
 *   admin@skillshop.dev       / Admin@123       ADMIN
 *   instructor@skillshop.dev  / Instructor@123  INSTRUCTOR
 *   student@skillshop.dev     / Student@123     STUDENT
 *   rafi@skillshop.dev        / Student@123     STUDENT
 *   mim@skillshop.dev         / Student@123     STUDENT
 */

const DAY_MS = 24 * 60 * 60 * 1000;

const daysFromNow = (days: number) => new Date(Date.now() + days * DAY_MS);

/** `seedId("c", 3)` → `c0000000-0000-4000-8000-000000000003` (valid uuid). */
const seedId = (tag: string, index: number) =>
	`${tag}0000000-0000-4000-8000-${String(index).padStart(12, "0")}`;

// Fixed course categories (shared with the course module in Phase 4).
const COURSE_CATEGORIES = [
	"Web Development",
	"Design",
	"Data Science",
	"Marketing",
	"Business",
] as const;

/** Admin account from env — created/refreshed only by the seed script. */
export const seedAdmin = async () => {
	const adminEmail = config.admin_email;
	const adminPassword = config.admin_password;

	if (!adminEmail || !adminPassword) {
		console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set, env admin not seeded");
		return;
	}

	const passwordHash = await hashPassword(adminPassword);
	const name = config.admin_name || "SkillShop Admin";

	await prisma.user.upsert({
		where: { email: adminEmail },
		update: {
			name,
			passwordHash,
			role: Role.ADMIN,
			provider: "CREDENTIALS",
			isVerified: true,
			isBlocked: false,
		},
		create: {
			name,
			email: adminEmail,
			passwordHash,
			role: Role.ADMIN,
			provider: "CREDENTIALS",
			isVerified: true,
		},
	});

	console.log(`Admin ready: ${adminEmail}`);
};

interface ISeedAccount {
	id: string;
	name: string;
	email: string;
	password: string;
	role: Role;
}

const DEMO_ACCOUNTS: ISeedAccount[] = [
	{
		id: seedId("a", 1),
		name: "Nadia Instructor",
		email: "instructor@skillshop.dev",
		password: "Instructor@123",
		role: Role.INSTRUCTOR,
	},
	{
		id: seedId("a", 2),
		name: "Sam Student",
		email: "student@skillshop.dev",
		password: "Student@123",
		role: Role.STUDENT,
	},
	{
		id: seedId("a", 3),
		name: "Rafi Ahmed",
		email: "rafi@skillshop.dev",
		password: "Student@123",
		role: Role.STUDENT,
	},
	{
		id: seedId("a", 4),
		name: "Mim Akter",
		email: "mim@skillshop.dev",
		password: "Student@123",
		role: Role.STUDENT,
	},
];

const seedAccounts = async () => {
	for (const demo of DEMO_ACCOUNTS) {
		const passwordHash = await hashPassword(demo.password);

		await prisma.user.upsert({
			where: { email: demo.email },
			update: {
				name: demo.name,
				passwordHash,
				role: demo.role,
				provider: "CREDENTIALS",
				isVerified: true,
				isBlocked: false,
			},
			create: {
				id: demo.id,
				name: demo.name,
				email: demo.email,
				passwordHash,
				role: demo.role,
				provider: "CREDENTIALS",
				isVerified: true,
			},
		});
	}

	console.log(`${DEMO_ACCOUNTS.length} demo accounts ready`);
};

interface ISeedCourse {
	index: number;
	title: string;
	description: string;
	category: (typeof COURSE_CATEGORIES)[number];
	price: number;
	capacity: number;
	startInDays: number;
}

const COURSE_SPECS: ISeedCourse[] = [
	{
		index: 1,
		title: "Full-Stack Web Development Bootcamp",
		description:
			"Build and deploy a complete web application with Node.js, Express and PostgreSQL. Covers REST APIs, authentication, validation and deployment.",
		category: "Web Development",
		price: 49.99,
		capacity: 30,
		startInDays: 14,
	},
	{
		index: 2,
		title: "React & Next.js in Practice",
		description:
			"A hands-on workshop on modern React: App Router, server components, forms, data fetching and responsive UI patterns.",
		category: "Web Development",
		price: 29.99,
		capacity: 25,
		startInDays: 21,
	},
	{
		index: 3,
		title: "UI/UX Design Foundations",
		description:
			"Learn the fundamentals of user research, wireframing, visual hierarchy and design systems for real products.",
		category: "Design",
		price: 24.99,
		capacity: 20,
		startInDays: 10,
	},
	{
		index: 4,
		title: "Python for Data Science",
		description:
			"Clean, analyse and visualise real datasets using Python, pandas and scikit-learn in one practical weekend workshop.",
		category: "Data Science",
		price: 39.99,
		capacity: 25,
		startInDays: 30,
	},
	{
		index: 5,
		title: "Digital Marketing Essentials",
		description:
			"Plan campaigns across search, social and email. Learn how to write copy, measure results and grow an audience.",
		category: "Marketing",
		price: 19.99,
		capacity: 40,
		startInDays: 7,
	},
	{
		index: 6,
		title: "Business Model Canvas for Startups",
		description:
			"Turn an idea into a clear business model. Work through customers, value propositions, channels and revenue streams.",
		category: "Business",
		price: 14.99,
		capacity: 15,
		startInDays: 18,
	},
];

const seedCourses = async (instructorId: string) => {
	for (const spec of COURSE_SPECS) {
		const shared = {
			title: spec.title,
			description: spec.description,
			category: spec.category,
			price: spec.price,
			capacity: spec.capacity,
			startDate: daysFromNow(spec.startInDays),
			instructorId,
		};

		await prisma.course.upsert({
			where: { id: seedId("c", spec.index) },
			// keep uploaded images and reserved seats untouched on re-seed
			update: shared,
			create: {
				id: seedId("c", spec.index),
				...shared,
			},
		});
	}

	console.log(`${COURSE_SPECS.length} sample courses ready`);
};

export const runSeed = async () => {
	console.log("Seeding SkillShop demo data...");

	await seedAdmin();
	await seedAccounts();

	const instructor = DEMO_ACCOUNTS[0];
	if (!instructor) {
		throw new Error("Seed instructor account is missing");
	}

	await seedCourses(instructor.id);

	console.log("\nDemo data ready. Sign in with:");
	console.log(
		`  ${config.admin_email}  / ${config.admin_password}  (ADMIN, from env)`,
	);
	console.log("  instructor@skillshop.dev  / Instructor@123  (INSTRUCTOR)");
	console.log("  student@skillshop.dev     / Student@123     (STUDENT)");
};

/** `npm run seed` (tsx src/app/utils/seed.ts) — never triggered by server boot. */
const entryPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
const invokedDirectly =
	pathToFileURL(entryPath).href === import.meta.url ||
	entryPath.replaceAll("\\", "/").endsWith("src/app/utils/seed.ts");

if (invokedDirectly) {
	runSeed()
		.then(async () => {
			await prisma.$disconnect();
		})
		.catch(async (error) => {
			console.error("Seed failed", error);
			await prisma.$disconnect();
			process.exit(1);
		});
}
