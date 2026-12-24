import cookieParser from "cookie-parser";
import cors from "cors";
import express, {
	type Application,
	type Request,
	type Response,
} from "express";
import config from "./app/config";
import errorHandler from "./app/middlewares/globalErrorHandler";
import { notFound } from "./app/middlewares/notFound";
import { AdminRoutes } from "./app/modules/admin/admin.route";
import { AuthRoutes } from "./app/modules/auth/auth.route";
import { CourseRoutes } from "./app/modules/course/course.route";
import { EnrollmentRoutes } from "./app/modules/enrollment/enrollment.route";
import { PaymentRoutes } from "./app/modules/payment/payment.route";
import { ReviewRoutes } from "./app/modules/review/review.route";
import { StatsRoutes } from "./app/modules/stats/stats.route";
import { UserRoutes } from "./app/modules/user/user.route";

const app: Application = express();

app.use(
	cors({
		origin: config.frontend_url,
		credentials: true,
	}),
);

// Stripe signs the exact raw bytes — this guard must precede express.json() so
// the webhook body is never re-parsed (it also marks the body as already read).
// The route is public and is hit directly by Stripe, never through the Next rewrite.
app.use("/api/v1/payments/webhook", express.raw({ type: "application/json" }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/v1/auth", AuthRoutes);
app.use("/api/v1/users", UserRoutes);
app.use("/api/v1/admin", AdminRoutes);
app.use("/api/v1/courses", CourseRoutes);
app.use("/api/v1/enrollments", EnrollmentRoutes);
app.use("/api/v1/payments", PaymentRoutes);
app.use("/api/v1/stats", StatsRoutes);
app.use("/api/v1", ReviewRoutes);

app.get("/", async (_: Request, res: Response) => {
	res.status(200).json({
		success: true,
		message: "SkillShop server is running",
	});
});

app.use(notFound);
app.use(errorHandler);

export default app;
