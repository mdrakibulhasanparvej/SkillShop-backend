import { Router } from "express";
import { Role } from "../../../../generated/prisma/enums";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { AdminController } from "./admin.controller";
import { updateUserSchema } from "./admin.schema";

const router = Router();

// Every /api/v1/admin/* route requires an ADMIN session. `auth()` re-reads the
// user from the database on each request, so role changes and blocks apply
// immediately — even to sessions that were issued before the change.
router.use(auth(Role.ADMIN));

router.get("/users", AdminController.listUsers);

router.patch(
	"/users/:id",
	validateRequest(updateUserSchema),
	AdminController.updateUser,
);

router.get("/payments", AdminController.listPayments);

export const AdminRoutes = router;
