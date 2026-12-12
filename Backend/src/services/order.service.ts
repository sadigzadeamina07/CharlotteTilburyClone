import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/app-error.js";
import { applyCoupon } from "./coupon-apply.js";
import { resolveShippingAddress } from "./address.js";
import {
  coinDiscountFor,
  earnCoins,
  getTier,
  hasFreeShipping,
  redeemCoins,
  refundCoins,
} from "./loyalty.js";
import type { CreateOrderInput, ListOrderQuery } from "../schemas/order.schema.js";

const FREE_SHIPPING_FROM_CENTS = 5000;
const SHIPPING_CENTS = 599;

export async function createOrder(userId: number, input: CreateOrderInput) {
  // ünvan: ya body-dəki shippingAddress, ya da saxlanmış addressId (sahiblik yoxlanır)
  const shippingAddress =
    input.shippingAddress ?? (await resolveShippingAddress(userId, input.addressId!));

  // $transaction: içəridə xəta atılsa, hər şey (stok, kupon, coin) geri qayıdır
  return prisma.$transaction(async (tx) => {
    const cartItems = await tx.cartItem.findMany({
      where: { userId },
      include: { products: true },
      orderBy: { id: "asc" },
    });
    if (cartItems.length === 0) {
      throw new AppError(422, "CART_EMPTY", "Cart is empty");
    }

    let subtotalCents = 0;
    for (const item of cartItems) {
      if (!item.products.isActive) {
        throw new AppError(422, "PRODUCT_UNAVAILABLE", `${item.products.name} is not available`);
      }
      // atomik stok rezervi: stok kifayət etmirsə count = 0
      const reserved = await tx.product.updateMany({
        where: { id: item.productId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
      if (reserved.count === 0) {
        throw new AppError(409, "INSUFFICIENT_STOCK", `Not enough stock for ${item.products.name}`);
      }
      subtotalCents += item.products.price * item.quantity;
    }

    let discountCents = 0;
    let couponId: number | null = null;
    if (input.couponCode) {
      const applied = await applyCoupon(tx, input.couponCode, subtotalCents);
      discountCents = applied.discountCents;
      couponId = applied.couponId;
    }

    // coin endirimi (0/150/300); kuponla birlikdə sifariş məbləğindən çox ola bilməz
    const coinsUsed = input.useCoins ?? 0;
    const coinDiscountCents = coinDiscountFor(coinsUsed);
    if (coinDiscountCents > subtotalCents - discountCents) {
      throw new AppError(422, "COINS_EXCEED_ORDER", "Coin discount exceeds order amount");
    }

    // SILVER / ROSE_GOLD: həmişə pulsuz çatdırılma
    const tier = await getTier(tx, userId);
    const shippingCents =
      subtotalCents >= FREE_SHIPPING_FROM_CENTS || hasFreeShipping(tier) ? 0 : SHIPPING_CENTS;
    const totalCents = subtotalCents - discountCents - coinDiscountCents + shippingCents;

    const order = await tx.order.create({
      data: {
        userId,
        shippingAddress, // snapshot
        subtotalCents,
        discountCents,
        shippingCents,
        totalCents,
        couponId,
        coinsUsed,
        loyaltyDiscountCents: coinDiscountCents,
        items: {
          create: cartItems.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            unitPriceCents: i.products.price, // qiymət snapshot-ı
          })),
        },
      },
      include: { items: true },
    });

    // order.id lazımdır, ona görə yaradılandan sonra; coin çatmırsa 422 -> hamısı rollback
    await redeemCoins(tx, userId, coinsUsed, order.id);

    await tx.cartItem.deleteMany({ where: { userId } });
    return order;
  });
}

async function listOrdersInternal(q: ListOrderQuery, userId?: number) {
  const where = {
    ...(userId !== undefined ? { userId } : {}),
    ...(q.status ? { status: q.status } : {}),
  };
  const [data, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { [q.sort]: q.order },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
      include: { items: true },
    }),
    prisma.order.count({ where }),
  ]);
  return { data, page: q.page, limit: q.limit, total };
}

export const listMyOrders = (userId: number, q: ListOrderQuery) => listOrdersInternal(q, userId);
export const listAllOrders = (q: ListOrderQuery) => listOrdersInternal(q);

export async function getMyOrder(userId: number, id: number) {
  // where: { id, userId } → başqasının sifarişi 404
  const order = await prisma.order.findFirst({
    where: { id, userId },
    include: { items: { include: { product: { select: { id: true, name: true } } } } },
  });
  if (!order) throw new AppError(404, "NOT_FOUND", "Order not found");
  return order;
}

export async function cancelOrder(userId: number, id: number) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({ where: { id, userId }, include: { items: true } });
    if (!order) throw new AppError(404, "NOT_FOUND", "Order not found");

    // yalnız PENDING ləğv olunur; guard ikiqat ləğvin qarşısını alır
    const updated = await tx.order.updateMany({
      where: { id, status: "PENDING" },
      data: { status: "CANCELLED" },
    });
    if (updated.count === 0) {
      throw new AppError(409, "ORDER_NOT_CANCELLABLE", "Only PENDING orders can be cancelled");
    }

    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }
    if (order.couponId) {
      await tx.coupon.updateMany({
        where: { id: order.couponId, usedCount: { gt: 0 } },
        data: { usedCount: { decrement: 1 } },
      });
    }
    await refundCoins(tx, id); // istifadə olunan coinlər geri qayıdır
    return tx.order.findUnique({ where: { id }, include: { items: true } });
  });
}

// user pay və admin pay eyni məntiqi paylaşır: PENDING -> PAID + coin qazanma (bir transaction-da)
async function payOrderById(id: number) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: { id, status: "PENDING" },
      data: { status: "PAID" },
    });
    if (updated.count === 0) {
      const exists = await tx.order.findUnique({ where: { id } });
      if (!exists) throw new AppError(404, "NOT_FOUND", "Order not found");
      throw new AppError(409, "ORDER_NOT_PAYABLE", "Only PENDING orders can be paid");
    }
    const order = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
    await earnCoins(tx, order.userId, order.id, order.totalCents);
    return order;
  });
}

export const markOrderPaid = (id: number) => payOrderById(id);

export async function payMyOrder(userId: number, id: number) {
  const order = await prisma.order.findFirst({ where: { id, userId } });
  if (!order) throw new AppError(404, "NOT_FOUND", "Order not found");
  return payOrderById(id);
}
