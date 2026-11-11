import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { changePasswordSchema, loginSchema, registerSchema, updateMeSchema } from "../schemas/auth.schema.js";
import * as authController  from "../controllers/auth.controller.js"
import { auth } from "../middleware/auth.js";
const router=Router()
router.post("/register", validate(registerSchema),authController.register)
router.post("/login",validate(loginSchema),authController.login)
router.get("/me" , auth ,authController.me)
router.patch("/me",auth,validate(updateMeSchema),authController.updateMe)
router.post("/change-password" ,auth,validate(changePasswordSchema) ,authController.changePassword)
export default router