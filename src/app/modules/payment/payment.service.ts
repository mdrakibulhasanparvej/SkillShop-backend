import status from "http-status";
import type Stripe from "stripe";
import { prisma } from "../../lib/prisma";
import {
	retrieveStripeCheckoutSession,
	STRIPE_CURRENCY,
	verifyStripeWebhook,
} from "../../lib/stripe";
import AppError from "../../utils/appError";
import {
	cancelPendingEnrollment,
	expirePendingEnrollments,
} from "../enrollment/enrollment.service";
import type {
	TCancelPaymentPayload,
	TVerifyPaymentPayload,
} from "./payment.schema";

const enrollmentPaymentSelect = {
	id: true,
	studentId: true,
	courseId: true,
	amount: true,
	status: true,
	transactionId: true,
	valId: true,
	paidAt: true,
	createdAt: true,
	updatedAt: true,
	course: {
		select: {
			id: true,
			title: true,
			imageUrl: true,
			category: true,
			startDate: true,
		},
	},
};

/** Checks the amount and currency Stripe reports against the DB enrollment. */
const validateSessionPayment = (
	session: Stripe.Checkout.Session,
	expectedAmount: number,
) => {
	const expectedCents = Math.round(expectedAmount * 100);

	if (session.amount_total !== expectedCents) {
		throw new AppError(
			status.BAD_REQUEST,
			"Payment amount does not match the enrollment amount",
		);
	}

	if (session.currency !== STRIPE_CURRENCY) {
		throw new AppError(
			status.BAD_REQUEST,
			"Payment currency does not match the enrollment currency",
		);
	}
};

/**
 * Idempotent PENDING -> PAID claim. A repeated webhook (or a webhook racing the
 * success page) updates zero rows and therefore changes nothing.
 */
const markEnrollmentPaid = async (
	enrollmentId: string,
	session: Stripe.Checkout.Session,
) => {
	const paymentIntentId =
		typeof session.payment_intent === "string"
			? session.payment_intent
			: (session.payment_intent?.id ?? null);

	const updated = await prisma.enrollment.updateMany({
		where: {
			id: enrollmentId,
			status: "PENDING",
			transactionId: session.id,
		},
		data: {
			status: "PAID",
			paidAt: new Date(),
			valId: paymentIntentId,
		},
	});

	return updated.count === 1;
};

const handleCheckoutCompleted = async (session: Stripe.Checkout.Session) => {
	if (session.payment_status !== "paid") {
		return;
	}

	const enrollment = await prisma.enrollment.findUnique({
		where: { transactionId: session.id },
		select: { id: true, amount: true, status: true },
	});

	if (!enrollment) {
		console.log(`No enrollment matches Stripe session ${session.id}`);
		return;
	}

	validateSessionPayment(session, Number(enrollment.amount));

	// already paid, or expired/cancelled (seat released) — never resurrect it
	if (enrollment.status !== "PENDING") {
		return;
	}

	await markEnrollmentPaid(enrollment.id, session);
};

const handleCheckoutExpired = async (session: Stripe.Checkout.Session) => {
	const enrollment = await prisma.enrollment.findUnique({
		where: { transactionId: session.id },
		select: { id: true, status: true },
	});

	if (!enrollment || enrollment.status !== "PENDING") {
		return;
	}

	// conditional PENDING -> CANCELLED + seat released exactly once
	await cancelPendingEnrollment(enrollment.id);
};

/**
 * POST /payments/webhook — public, called by Stripe directly with the raw body.
 * The signature is verified first; any handling error is logged and still
 * acknowledged with 200 so Stripe does not retry a permanently failing event.
 */
const handleWebhook = async (
	rawBody: Buffer,
	signature: string | undefined,
) => {
	const event = verifyStripeWebhook(rawBody, signature);

	switch (event.type) {
		case "checkout.session.completed": {
			try {
				await handleCheckoutCompleted(
					event.data.object as Stripe.Checkout.Session,
				);
			} catch (error) {
				console.log("checkout.session.completed handling failed", error);
			}
			break;
		}
		case "checkout.session.expired": {
			try {
				await handleCheckoutExpired(
					event.data.object as Stripe.Checkout.Session,
				);
			} catch (error) {
				console.log("checkout.session.expired handling failed", error);
			}
			break;
		}
		default:
			break;
	}

	return { received: true };
};

/**
 * POST /payments/verify — the student's success page calls this with the
 * Checkout Session id. Confirms the session with Stripe and applies the same
 * idempotent PENDING -> PAID update as the webhook (useful before the webhook
 * arrives, and for local testing).
 */
const verifyPayment = async (
	student: Express.User,
	payload: TVerifyPaymentPayload,
) => {
	const enrollment = await prisma.enrollment.findUnique({
		where: { transactionId: payload.sessionId },
		select: { id: true, studentId: true, amount: true, status: true },
	});

	if (!enrollment) {
		throw new AppError(
			status.NOT_FOUND,
			"No enrollment found for this payment session",
		);
	}

	if (enrollment.studentId !== student.id) {
		throw new AppError(
			status.FORBIDDEN,
			"This payment session belongs to another account",
		);
	}

	if (enrollment.status === "PENDING") {
		const session = await retrieveStripeCheckoutSession(
			payload.sessionId,
		).catch(() => {
			throw new AppError(status.BAD_REQUEST, "Invalid checkout session id");
		});

		if (session.payment_status === "paid") {
			validateSessionPayment(session, Number(enrollment.amount));
			await markEnrollmentPaid(enrollment.id, session);
		}
	}

	return await prisma.enrollment.findUniqueOrThrow({
		where: { id: enrollment.id },
		select: enrollmentPaymentSelect,
	});
};

/**
 * POST /payments/cancel — the student cancelled on the Stripe Checkout page.
 * Cancels their own PENDING enrollment and releases the seat exactly once.
 */
const cancelPayment = async (
	student: Express.User,
	payload: TCancelPaymentPayload,
) => {
	await expirePendingEnrollments();

	return await cancelPendingEnrollment(payload.enrollmentId, student.id);
};

export const PaymentService = {
	handleWebhook,
	verifyPayment,
	cancelPayment,
};
