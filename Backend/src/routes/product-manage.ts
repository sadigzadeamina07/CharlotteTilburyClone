import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { requireRole } from "../middleware/require-role.js";
import { uploadImage } from "../lib/upload.js";
import * as c from "../controllers/product-manage.js";

const router = Router();

router.get("/:id", c.getOne);
router.patch("/:id", auth, requireRole("ADMIN"), c.update);
router.delete("/:id", auth, requireRole("ADMIN"), c.remove);
router.post("/:id/image", auth, requireRole("ADMIN"), uploadImage, c.uploadImage);

export default router;
