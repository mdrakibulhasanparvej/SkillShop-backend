import status from "http-status";
import AppError from "../../utils/appError";
import { catchAsync } from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import type {
	TCancelPaymentPayload,
	TVerifyPaymentPayload,
} from "./payment.schema";
import { PaymentService } from "./payment.service";

const handleWebhook = catchAsync(async (req, res) => {
	const rawBody = req.body;

	// express.raw() is mounted on this exact path ahead of express.json()
	if (!Buffer.isBuffer(rawBody)) {
		throw new AppError(
			status.BAD_REQUEST,
			"Stripe webhook requires a raw request body",
		);
	}

	const signature = req.headers["stripe-signature"];

	await PaymentService.handleWebhook(
		rawBody,
		typeof signature === "string" ? signature : undefined,
	);

	// Stripe only inspects the status code — keep the acknowledgement minimal
	res.status(status.OK).json({ received: true });
});

const verifyPayment = catchAsync(async (req, res) => {
	const user = req.user as Express.User;
	const payload = req.body as TVerifyPaymentPayload;

	const result = await PaymentService.verifyPayment(user, payload);

	sendResponse(res, {
		message: "Payment verified successfully",
		data: result,
	});
});

const cancelPayment = catchAsync(async (req, res) => {
	const user = req.user as Express.User;
	const payload = req.body as TCancelPaymentPayload;

	const result = await PaymentService.cancelPayment(user, payload);

	sendResponse(res, {
		message: "Enrollment cancelled and seat released",
		data: result,
	});
});

export const PaymentController = {
	handleWebhook,
	verifyPayment,
	cancelPayment,
};
