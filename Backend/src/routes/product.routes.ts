import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { requireRole } from "../middleware/require-role.js";
import { validate } from "../middleware/validate.js";
import { createProductSchema, updateProductSchema } from "../schemas/product.schema.js";
import * as productController from "../controllers/product.controller.js"
const  router=Router()
router.get("/",productController.list)
router.get("/:id",productController.getById)
router.post("/",auth,requireRole("ADMIN"),validate(createProductSchema),productController.create)
router.delete("/:id",auth,requireRole("ADMIN"),productController.remove)
router.patch("/:id",auth,requireRole("ADMIN"),validate(updateProductSchema),productController.update)

export default router