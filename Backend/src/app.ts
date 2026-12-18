import express from "express";
import helmet from "helmet";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";
import { UPLOAD_DIR } from "./lib/upload.js";
import { authLimiter, loginLimiter } from "./lib/rate-limit.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { openapi } from "./docs/openapi.js";
import authRoutes from "./routes/auth.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import categoryManageRoutes from "./routes/category-manage.js";
import productRoutes from "./routes/product.routes.js";
import productManageRoutes from "./routes/product-manage.js";
import cartRoutes from "./routes/cart.routes.js";
import { wishlistRouter } from "./routes/wishlist.routes.js";
import orderRoutes from "./routes/order.route.js";
import adminOrderRoutes from "./routes/admin-order.routes.js";
import couponRoutes from "./routes/coupon.routes.js";
import addressRoutes from "./routes/address.js";
import beautyProfileRoutes from "./routes/beauty-profile.js";
import loyaltyRoutes from "./routes/loyalty.js";

export const app = express();

// ---- Təhlükəsizlik ----
app.set("trust proxy", 1); // Render arxasında əsl IP
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// ---- CORS ----
const clientUrl = env.CLIENT_URL.replace(/\/$/, ""); 
app.use(cors({ origin: clientUrl }));
app.use(express.json());

// ---- Sistem ----
app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", db: "ok" });
  } catch {
    res.status(503).json({ status: "error", db: "down" });
  }
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));
app.get("/docs.json", (_req, res) => res.json(openapi));
app.use("/uploads", express.static(UPLOAD_DIR));

// ---- Limitlər (route-lardan ƏVVƏL olmalıdır) ----
app.use("/auth/login", loginLimiter);
app.use("/auth/register", authLimiter());
app.use("/auth/change-password", authLimiter());

app.use("/auth", authRoutes);
app.use("/categories", categoryRoutes, categoryManageRoutes);
app.use("/products", productRoutes, productManageRoutes);
app.use("/cart", cartRoutes);
app.use("/wishlist", wishlistRouter);
app.use("/orders", orderRoutes);
app.use("/admin/orders", adminOrderRoutes);
app.use("/coupons", couponRoutes);
app.use("/addresses", addressRoutes);
app.use("/beauty-profile", beautyProfileRoutes);
app.use("/loyalty", loyaltyRoutes);

app.use(notFound);
app.use(errorHandler);