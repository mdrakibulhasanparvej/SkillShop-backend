import app from "./app";
import config from "./app/config";
import transporter from "./app/lib/nodeMailer";
import { prisma } from "./app/lib/prisma";
import { connectRedis } from "./app/lib/redis";

const port = config.port;

if (!port) {
	throw new Error("port is missing in env");
}

/**
 * Local development entry point. On Vercel the same Express app is served by
 * `api/index.ts` instead. The admin/demo data is only created by `npm run seed`
 * (never on boot), and pending enrollments expire lazily / via the Stripe
 * webhook (no setInterval — it would not survive on serverless).
 */
const main = async () => {
	try {
		await prisma.$connect();
		console.log("Connected to database successfully");

		await connectRedis()
			.then(() => console.log("Redis connected successfully"))
			.catch((error: unknown) => {
				// the API still boots so non-Redis routes work; OTP / password-reset
				// endpoints will fail until the hosted Redis credentials are fixed
				console.log("Redis not reachable, auth OTP flows will fail", error);
			});

		await transporter.verify().catch((error: unknown) => {
			console.log("nodemailer not reachable, OTP mails will fail", error);
		});

		app.listen(port, () => {
			console.log(`Server is running on port: ${port}`);
		});
	} catch (error) {
		console.log("Failed to start the server", error);
		prisma.$disconnect();
		process.exit(1);
	}
};

main();
