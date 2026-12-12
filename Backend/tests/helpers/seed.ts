import { prisma } from "../../src/lib/prisma.js";

// Sifariş və ünvan testləri üçün ortaq ünvan
export const ADDRESS = {
  fullName: "Test User",
  line1: "Main St 1",
  city: "Baku",
  postalCode: "1000",
  country: "AZ",
};

let n = 0;

// Qaytarır: { product, category }
export async function seedProduct(over: Record<string, unknown> = {}) {
  n++;
  const category = await prisma.category.create({
    data: { name: `Cat-${Date.now()}-${n}` },
  });
  const product = await prisma.product.create({
    data: {
      name: `Lipstick ${n}`,
      description: "Test product",
      price: 3200,
      stock: 10,
      categoryId: category.id,
      ...over,
    },
  });
  return { product, category };
}