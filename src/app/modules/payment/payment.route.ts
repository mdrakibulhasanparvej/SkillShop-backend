import { Router } from "express";
import { Role } from "../../../../generated/prisma/enums";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { PaymentController } from "./payment.controller";
import { cancelPaymentSchema, verifyPaymentSchema } from "./payment.schema";

const router = Router();

// Public: Stripe calls this directly with the raw body (raw guard in src/app.ts).
router.post("/webhook", PaymentController.handleWebhook);

// Student's success / cancel pages
router.post(
	"/verify",
	auth(Role.STUDENT),
	validateRequest(verifyPaymentSchema),
	PaymentController.verifyPayment,
);

router.post(
	"/cancel",
	auth(Role.STUDENT),
	validateRequest(cancelPaymentSchema),
	PaymentController.cancelPayment,
);

export const PaymentRoutes = router;
