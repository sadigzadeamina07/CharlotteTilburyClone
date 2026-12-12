// Yoxlama: npx tsx prisma/check.ts (Backend/ içində). Seed düzgün bazaya düşüb?
import { prisma } from "../src/lib/prisma.js";

console.log("Baza:", (process.env.DATABASE_URL ?? "").split("/").pop()?.split("?")[0]);
console.log("Məhsul:", await prisma.product.count());
console.log("eGift məhsul:", await prisma.product.count({ where: { name: { startsWith: "eGift Card" } } }));
console.log("Kuponlar:", await prisma.coupon.findMany({ select: { code: true, isActive: true, expiresAt: true } }));
await prisma.$disconnect();
