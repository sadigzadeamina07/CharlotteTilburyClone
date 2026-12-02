import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { addToCartSchema, updateCartSchema } from "../schemas/cart.schema.js";
import { validate } from "../middleware/validate.js";
import * as cartController from "../controllers/cart.controller.js"
const router=Router()
router.post("/",auth,validate(addToCartSchema),cartController.add)
router.get("/",auth,cartController.list)
router.patch("/:id",auth,validate(updateCartSchema),cartController.updateItem)

router.delete("/:id",auth,cartController.remove)


export default router