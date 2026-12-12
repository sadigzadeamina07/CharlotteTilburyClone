import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as c from "../controllers/loyalty.js";

const router = Router();
router.use(auth);

router.get("/", c.summary);
router.get("/transactions", c.transactions);

export default router;
