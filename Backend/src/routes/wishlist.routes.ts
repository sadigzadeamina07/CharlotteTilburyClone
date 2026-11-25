import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { addtoWishlistSchema } from "../schemas/wishlist.schema.js";
import { add, list, remove } from "../controllers/wishlist.controller.js";

export const wishlistRouter=Router()
wishlistRouter.post("/",auth,validate(addtoWishlistSchema),add)
wishlistRouter.get("/",auth,list)
wishlistRouter.delete("/:id",auth,remove)