import express from "express";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { env } from "./config/env.js";
import helmet from "helmet";
import cors from "cors";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import Authrouter from "./routes/auth.routes.js";
import { prisma } from "./lib/prisma.js";
import { wishlistRouter } from "./routes/wishlist.routes.js";
import orderRoutes from "./routes/order.route.js";
import cartRoutes from "./routes/cart.routes.js";
import couponRoutes from "./routes/coupon.routes.js";
import adminOrderRoutes from "./routes/admin-order.routes.js";
import swaggerUi from "swagger-ui-express";
import { openapi } from "./docs/openapi.js";
// ---- yeni ----
import { loginLimiter } from "./lib/rate-limit.js";
import { UPLOAD_DIR } from "./lib/upload.js";
import productManageRoutes from "./routes/product-manage.js";
import categoryManageRoutes from "./routes/category-manage.js";
import addressRoutes from "./routes/address.js";
import beautyProfileRoutes from "./routes/beauty-profile.js";
import loyaltyRoutes from "./routes/loyalty.js";

export const app = express();

app.set("trust proxy", 1); // Render proxy arxasında düzgün IP (rate limit üçün)
// cross-origin: /uploads şəkilləri frontend-də (başqa port/domen) görünsün
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// CORS: brauzer origin-i CLIENT_URL ilə TAM eyni olmalıdır (sonda "/" olmadan)
const clientUrl = env.CLIENT_URL.replace(/\/$/, "");
// lokalda istənilən localhost portu
const localhost = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;
// Vercel preview ünvanları (git-main və hər deploy üçün ayrı ünvan yaranır)
const vercelPreview =
  /^https:\/\/charlotte-tilbury-clone-[a-z0-9-]*-amina-sadigzades-projects\.vercel\.app$/;

app.use(
  cors({
    origin:
      env.NODE_ENV === "production"
        ? [clientUrl, vercelPreview]
        : [clientUrl, localhost, vercelPreview],
  }),
);
app.use(express.json());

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

app.use("/auth/login", loginLimiter); // /auth mount-undan ƏVVƏL olmalıdır
app.use("/auth", Authrouter);

app.use("/coupons", couponRoutes);
app.use("/orders", orderRoutes);
app.use("/admin/orders", adminOrderRoutes);
app.use("/cart", cartRoutes);
app.use("/wishlist", wishlistRouter);

app.use("/categories", categoryRoutes);
app.use("/categories", categoryManageRoutes); // PATCH/DELETE /:id
app.use("/products", productRoutes);
app.use("/products", productManageRoutes); // GET/PATCH/DELETE /:id, POST /:id/image

app.use("/addresses", addressRoutes);
app.use("/beauty-profile", beautyProfileRoutes);
app.use("/loyalty", loyaltyRoutes);

app.use(notFound);
app.use(errorHandler);