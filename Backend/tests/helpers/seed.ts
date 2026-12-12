import { prisma } from "../../src/lib/prisma.js";

// Product-un məcburi sahələri fərqlidirsə (məs. slug), YALNIZ burada düzəlt.
let n = 0;
export async function seedProduct(over: Record<string, unknown> = {}) {
  n++;
  const category = await prisma.category.create({ data: { name: `Cat-${Date.now()}-${n}` } });
  const product = await prisma.product.create({
    data: { name: `Lipstick ${n}`, price: 3200, stock: 10, categoryId: category.id, ...over },
  });
  return { category, product };
}

// Order schema-dakı shippingAddress sahələri ilə eyni olmalıdır
export const ADDRESS = {
  fullName: "Test User",
  line1: "1 Main Street",
  city: "Baku",
  postalCode: "AZ1000",
  country: "Azerbaijan",
};
