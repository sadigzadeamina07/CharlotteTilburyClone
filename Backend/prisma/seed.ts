// Frontend-dəki JSON məhsullarını bazaya yazır. İşə salmaq (Backend/ içində): npx tsx prisma/seed.ts
import { readFileSync } from "node:fs";
import { prisma } from "../src/lib/prisma.js";

const files = [
  ["Best Sellers", "../src/Data/CharlotteTilbury_BestSellers_Full.json"],
  ["Trending Now", "../src/Data/CharlotteTilbury_TrendingNow_Full.json"],
] as const;

for (const [categoryName, path] of files) {
  const category = await prisma.category.upsert({
    where: { name: categoryName },
    update: {},
    create: { name: categoryName },
  });

  for (const p of JSON.parse(readFileSync(path, "utf8"))) {
    const name = p.title.trim(); // frontend məhsulu adına görə tapır
    if (await prisma.product.findFirst({ where: { name } })) continue; // təkrar yaratma

    await prisma.product.create({
      data: {
        name,
        description: p.description ?? "",
        price: Math.round(Number(String(p.price).replace(/[^0-9.]/g, "")) * 100), // sent
        stock: 50,
        categoryId: category.id,
      },
    });
  }
}

console.log("Məhsul sayı:", await prisma.product.count());
await prisma.$disconnect();
