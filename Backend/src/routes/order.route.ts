import { Router } from "express";
import * as controller from "../controllers/order.controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.post("/", auth, controller.create);
router.get("/", auth, controller.list);
router.get("/:id", auth, controller.getOne);
router.post("/:id/pay", auth, controller.pay);
router.post("/:id/cancel", auth, controller.cancel);

export default router;