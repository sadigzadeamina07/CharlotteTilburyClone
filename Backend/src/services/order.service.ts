import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/app-error.js";
import type { CreateOrderInput, ListOrdersQuery } from "../schemas/order.schema.js";

export async function createOrder(userId: number, input: CreateOrderInput) {
  return prisma.$transaction(async (tx) => {
    const cartItems = await tx.cartItem.findMany({
      where: { userId },
      include: { products: true },
    });
    if (cartItems.length === 0) {
      throw new AppError(400, "EMPTY_CART", "Cart is empty");
    }

    for (const item of cartItems) {
      const result = await tx.product.updateMany({
        where: { id: item.productId, isActive: true, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
      if (result.count === 0) {
        throw new AppError(409, "OUT_OF_STOCK", `Not enough stock for ${item.products.name}`);
      }
    }

    const subtotalCents = cartItems.reduce(
      (sum, item) => sum + item.products.price * item.quantity,
      0,
    );
    const shippingCents = subtotalCents >= 5000 ? 0 : 599;

    const order = await tx.order.create({
      data: {
        userId,
        shippingAddress: input.shippingAddress,
        subtotalCents,
        shippingCents,
        totalCents: subtotalCents + shippingCents,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPriceCents: item.products.price,
          })),
        },
      },
      include: { items: true },
    });

    await tx.cartItem.deleteMany({ where: { userId } });
    return order;
  });
}
export async function listOrders(userId: number, q: ListOrdersQuery) {
  const where = { userId, status: q.status };
  const [data, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { items: true },
      orderBy: { createdAt: "desc" },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    prisma.order.count({ where }),
  ]);
  return { data, page: q.page, limit: q.limit, total };
}

export async function getOrderById(userId: number, id: number) {
  const order = await prisma.order.findFirst({
    where: { id, userId },
    include: { items: true },
  });
  if (!order) throw new AppError(404, "NOT_FOUND", "Order not found");
  return order;
}

async function throwTransitionError(userId: number, id: number): Promise<never> {
  const order = await prisma.order.findFirst({ where: { id, userId } });
  if (!order) throw new AppError(404, "NOT_FOUND", "Order not found");
  throw new AppError(409, "INVALID_STATUS", `Order is already ${order.status}`);
}

export async function payOrder(userId: number, id: number) {
  const result = await prisma.order.updateMany({
    where: { id, userId, status: "PENDING" },
    data: { status: "PAID" },
  });
  if (result.count === 0) await throwTransitionError(userId, id);
  return getOrderById(userId, id);
}

export async function cancelOrder(userId: number, id: number) {
  await prisma.$transaction(async (tx) => {
    const result = await tx.order.updateMany({
      where: { id, userId, status: "PENDING" },
      data: { status: "CANCELLED" },
    });
    if (result.count === 0) await throwTransitionError(userId, id);

    const items = await tx.orderItem.findMany({ where: { orderId: id } });
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }
  });
  return getOrderById(userId, id);
}