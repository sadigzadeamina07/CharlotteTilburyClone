import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { requireRole } from "../middleware/require-role.js";
import { validate } from "../middleware/validate.js";
import { createCategorySchema } from "../schemas/category.schema.js";
import * as categoryController from "../controllers/category.controller.js"
const router=Router()
router.get("/",categoryController.list)
router.post("/",auth,requireRole("ADMIN"),validate(createCategorySchema),categoryController.create)
export default router