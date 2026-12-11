import express from "express";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { env } from "./config/env.js";
import helmet from "helmet"
import cors from "cors"
import productRoutes from "./routes/product.routes.js"
import categoryRoutes from "./routes/category.routes.js"
import Authrouter from "./routes/auth.routes.js";
import {prisma } from "./lib/prisma.js"
import { wishlistRouter } from "./routes/wishlist.routes.js";
import orderRoutes from "./routes/order.route.js";
import cartRoutes from "./routes/cart.routes.js";
import swaggerUi from "swagger-ui-express";
import { openapi } from "./docs/openapi.js";
export const app = express()
app.use(helmet())
// lokalda istənilən localhost portuna icazə ver, productionda yalnız CLIENT_URL
const localhost = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/
app.use(cors({origin: env.NODE_ENV === "production" ? env.CLIENT_URL : [env.CLIENT_URL, localhost]}))
app.use(express.json())
app.get("/health",async (_req,res)=>{
    try{
        await prisma.$queryRaw`SELECT 1`
        res.json({status:"ok",db:"ok"})
    }
    catch{
        res.status(503).json({status:"error",db:"down"})
    }
})
import couponRoutes from "./routes/coupon.routes.js";
app.use("/coupons", couponRoutes);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));
app.get("/docs.json", (_req, res) => res.json(openapi));
app.use("/orders", orderRoutes);
app.use("/cart", cartRoutes);
app.use("/categories",categoryRoutes)
app.use("/auth",Authrouter)
app.use("/products",productRoutes)
app.use("/wishlist",wishlistRouter)
app.use(notFound)
app.use(errorHandler)