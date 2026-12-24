import status from "http-status";
import Stripe from "stripe";
import config from "../config";
import AppError from "../utils/appError";

export const STRIPE_CURRENCY = "usd";

// Stripe requires expires_at to be at least 30 minutes after creation. Our lazy
// expiry cancels pending enrollments after 30 minutes, so the hosted Checkout
// page lives 31 minutes to avoid a Stripe validation error.
const CHECKOUT_SESSION_TTL_SECONDS = 31 * 60;

let stripeClient: Stripe | null = null;

const getStripe = () => {
	if (!config.stripe_secret_key) {
		throw new AppError(
			status.INTERNAL_SERVER_ERROR,
			"Stripe is not configured on this server",
		);
	}

	if (!stripeClient) {
		stripeClient = new Stripe(config.stripe_secret_key);
	}

	return stripeClient;
};

export interface ICreateCheckoutSessionParams {
	enrollmentId: string;
	studentId: string;
	courseId: string;
	customerEmail: string;
	courseTitle: string;
	/** Price in major units (USD) taken from the database, never from the client. */
	amount: number;
	successUrl: string;
	cancelUrl: string;
}

/** Creates a one-time Stripe Checkout Session for an enrollment. */
export const createStripeCheckoutSession = async (
	params: ICreateCheckoutSessionParams,
) => {
	const stripe = getStripe();

	return await stripe.checkout.sessions.create({
		mode: "payment",
		customer_email: params.customerEmail,
		client_reference_id: params.enrollmentId,
		line_items: [
			{
				quantity: 1,
				price_data: {
					currency: STRIPE_CURRENCY,
					unit_amount: Math.round(params.amount * 100),
					product_data: { name: params.courseTitle },
				},
			},
		],
		metadata: {
			enrollmentId: params.enrollmentId,
			studentId: params.studentId,
			courseId: params.courseId,
		},
		success_url: params.successUrl,
		cancel_url: params.cancelUrl,
		expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_SESSION_TTL_SECONDS,
	});
};

export const retrieveStripeCheckoutSession = async (sessionId: string) => {
	const stripe = getStripe();
	return await stripe.checkout.sessions.retrieve(sessionId);
};

/**
 * Verifies the Stripe signature against the exact raw request body and returns
 * the parsed event. Throws 400 when the signature is missing or invalid.
 */
export const verifyStripeWebhook = (
	rawBody: Buffer,
	signature: string | undefined,
): Stripe.Event => {
	if (!config.stripe_webhook_secret) {
		throw new AppError(
			status.INTERNAL_SERVER_ERROR,
			"Stripe webhook secret is not configured on this server",
		);
	}

	if (!signature) {
		throw new AppError(status.BAD_REQUEST, "Missing Stripe signature");
	}

	try {
		return getStripe().webhooks.constructEvent(
			rawBody,
			signature,
			config.stripe_webhook_secret,
		);
	} catch {
		throw new AppError(status.BAD_REQUEST, "Invalid Stripe webhook signature");
	}
};
