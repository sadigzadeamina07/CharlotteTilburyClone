import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { requireRole } from "../middleware/require-role.js";
import { validate } from "../middleware/validate.js";
import { createProductSchema } from "../schemas/product.schema.js";
import * as productController from "../controllers/product.controller.js";

const router = Router();

router.get("/", productController.list);
router.post("/", auth, requireRole("ADMIN"), validate(createProductSchema), productController.create);
// GET/PATCH/DELETE /:id və şəkil yükləmə routes/product-manage.ts-dədir

export default router;
