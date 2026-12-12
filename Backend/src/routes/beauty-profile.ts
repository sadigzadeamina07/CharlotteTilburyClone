import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as c from "../controllers/beauty-profile.js";

const router = Router();
router.use(auth);

router.get("/", c.get);
router.put("/", c.put);
router.delete("/", c.remove);

export default router;
