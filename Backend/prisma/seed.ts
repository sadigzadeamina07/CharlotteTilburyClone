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

// eGift Card məhsulları (səbətə və sifarişə adi məhsul kimi düşür)
const giftCategory = await prisma.category.upsert({
  where: { name: "Gift Cards" },
  update: {},
  create: { name: "Gift Cards" },
});
for (const value of [10, 25, 50, 75, 100]) {
  const name = `eGift Card £${value}`;
  if (await prisma.product.findFirst({ where: { name } })) continue;
  await prisma.product.create({
    data: {
      name,
      description: "Digital gift card",
      price: value * 100,
      stock: 999,
      categoryId: giftCategory.id,
    },
  });
}

// Kuponlar (type: PERCENT = faiz, FIXED = sentlə; code həmişə böyük hərflə)
const coupons = [
  { code: "DARLING15", type: "PERCENT", value: 15, minSubtotalCents: 0 },
  { code: "WELCOME5", type: "FIXED", value: 500, minSubtotalCents: 3000 },
] as const;
for (const c of coupons) {
  await prisma.coupon.upsert({ where: { code: c.code }, update: {}, create: { ...c } });
}

console.log("Məhsul sayı:", await prisma.product.count());
await prisma.$disconnect();
