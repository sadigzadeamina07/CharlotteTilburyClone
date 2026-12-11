import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { requireRole } from "../middleware/require-role.js";
import * as orderController from "../controllers/order.controller.js";

const router = Router();

router.use(auth, requireRole("ADMIN"));

router.get("/", orderController.adminList);
router.patch("/:id/pay", orderController.adminPay);

export default router;
