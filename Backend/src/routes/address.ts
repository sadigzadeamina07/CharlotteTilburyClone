import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as c from "../controllers/address.js";

const router = Router();
router.use(auth);

router.get("/", c.list);
router.post("/", c.create);
router.patch("/:id", c.update);
router.delete("/:id", c.remove);

export default router;
