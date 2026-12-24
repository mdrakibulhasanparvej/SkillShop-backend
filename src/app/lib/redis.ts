import { createClient } from "redis";
import config from "../config";

const redisClient = createClient({
	username: config.redis_username,
	password: config.redis_password,
	socket: {
		host: config.redis_host,
		port: Number(config.redis_port),
		// fail fast instead of retrying forever: a dead Redis must not hang a
		// Vercel function or block local startup
		connectTimeout: 5_000,
		reconnectStrategy: (retries) =>
			retries > 2
				? new Error("Redis unreachable")
				: Math.min(retries * 250, 1_000),
	},
});

redisClient.on("error", (error) => {
	console.log("Redis client error", error);
});

let connectPromise: Promise<unknown> | null = null;

/**
 * Connects the shared Redis client once. `src/server.ts` (local dev) and
 * `api/index.ts` (Vercel function) both call this before handling requests, so
 * the hosted Redis service is connected in both environments.
 */
export const connectRedis = async () => {
	if (redisClient.isOpen) {
		return;
	}

	if (!connectPromise) {
		connectPromise = redisClient.connect().catch((error: unknown) => {
			connectPromise = null;
			throw error;
		});
	}

	await connectPromise;
};

export default redisClient;
