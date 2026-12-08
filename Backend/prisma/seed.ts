import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prisma } from "../src/lib/prisma.js";

interface JsonProduct {
  title?: string;
  subtitle?: string;
  price?: number | string;
  description?: string;
  aboutTheProduct?: string;
  outOfStock?: boolean | string;
  discontinued?: boolean | string;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "../../src/Data");

function loadJson(fileName: string): JsonProduct[] {
  const fullPath = path.join(dataDir, fileName);
  if (!fs.existsSync(fullPath)) return [];
  return JSON.parse(fs.readFileSync(fullPath, "utf-8")) as JsonProduct[];
}

async function main() {
  const trending = loadJson("CharlotteTilbury_TrendingNow_Full.json");
  const bestSellers = loadJson("CharlotteTilbury_BestSellers_Full.json");

  const trendingCat = await prisma.category.upsert({
    where: { name: "Trending Now" },
    update: {},
    create: { name: "Trending Now" },
  });

  const bestSellersCat = await prisma.category.upsert({
    where: { name: "Best Sellers" },
    update: {},
    create: { name: "Best Sellers" },
  });

  const existingProducts = await prisma.product.findMany({
    select: { name: true },
  });
  const existingNames = new Set(existingProducts.map((p) => p.name.trim().toLowerCase()));

  const toCreate: {
    name: string;
    description: string;
    price: number;
    stock: number;
    isActive: boolean;
    categoryId: number;
  }[] = [];

  const enqueue = (items: JsonProduct[], categoryId: number) => {
    for (const item of items) {
      const name = item.title?.trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if (existingNames.has(key)) continue;
      existingNames.add(key);

      const rawPrice = Number(String(item.price ?? 0).replace(/[^0-9.]/g, ""));
      const priceCents = Number.isFinite(rawPrice) ? Math.round(rawPrice * 100) : 0;
      const isOutOfStock = item.outOfStock === true || item.outOfStock === "true";
      const isDiscontinued = item.discontinued === true || item.discontinued === "true";

      toCreate.push({
        name,
        description: item.aboutTheProduct || item.description || item.subtitle || "",
        price: Math.max(0, priceCents),
        stock: isOutOfStock ? 0 : 25,
        isActive: !isDiscontinued,
        categoryId,
      });
    }
  };

  enqueue(trending, trendingCat.id);
  enqueue(bestSellers, bestSellersCat.id);

  if (toCreate.length > 0) {
    await prisma.product.createMany({ data: toCreate });
  }

  console.log(`Seed complete. Added ${toCreate.length} products.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
