import type { IncomingMessage, ServerResponse } from "node:http";
import app from "../src/app";
import { connectRedis } from "../src/app/lib/redis";

/**
 * Vercel serverless entry point. `vercel.json` rewrites every request to this
 * function, which makes sure the hosted Redis client is connected and then
 * hands the request to the same Express app that `src/server.ts` runs locally.
 */
export default async function handler(
	req: IncomingMessage,
	res: ServerResponse,
) {
	try {
		await connectRedis();
	} catch (error) {
		// Let Express' error handler answer any request that needs Redis.
		console.log("Redis connection failed", error);
	}

	return app(req, res);
}
