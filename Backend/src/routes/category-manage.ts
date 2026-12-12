import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { requireRole } from "../middleware/require-role.js";
import * as c from "../controllers/category-manage.js";

const router = Router();

router.patch("/:id", auth, requireRole("ADMIN"), c.update);
router.delete("/:id", auth, requireRole("ADMIN"), c.remove);

export default router;
