import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { requireRole } from "../middleware/require-role.js";
import * as couponController from "../controllers/coupon.controller.js";

const router = Router();

router.get("/preview", auth, couponController.preview);
router.post("/", auth, requireRole("ADMIN"), couponController.create);
router.get("/", auth, requireRole("ADMIN"), couponController.list);

export default router;
