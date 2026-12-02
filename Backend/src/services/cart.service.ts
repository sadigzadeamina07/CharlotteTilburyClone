import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/app-error.js";
import type { AddToCartInput, UpdateCartInput } from "../schemas/cart.schema.js";

export async function addToCart(userId: number, input: AddToCartInput) {
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
  });
  if (!product) throw new AppError(404, "NOT_FOUND", "Product not found");

  return prisma.cartItem.upsert({
    where: { userId_productId: { userId, productId: input.productId } },
    update: { quantity: { increment: input.quantity } },
    create: { userId, productId: input.productId, quantity: input.quantity },
  });
}

export async function getCart(userId: number) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      products: { select: { id: true, name: true, price: true, stock: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  const subtotal = items.reduce((sum, i) => sum + i.products.price * i.quantity, 0);
  return { items, subtotal };
}

export async function updateCartItem(userId: number, id: number, input: UpdateCartInput) {
  const result = await prisma.cartItem.updateMany({
    where: { id, userId },
    data: { quantity: input.quantity },
  });
  if (result.count === 0) throw new AppError(404, "NOT_FOUND", "Cart item not found");
  return prisma.cartItem.findUnique({ where: { id } });
}

export async function removeFromCart(userId: number, id: number) {
  const result = await prisma.cartItem.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw new AppError(404, "NOT_FOUND", "Cart item not found");
}
