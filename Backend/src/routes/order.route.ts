import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as orderController from "../controllers/order.controller.js";

const router = Router();

router.use(auth);

router.post("/", orderController.create);
router.get("/", orderController.list);
router.get("/:id", orderController.getOne);
router.post("/:id/pay", orderController.pay);
router.post("/:id/cancel", orderController.cancel);

export default router;
