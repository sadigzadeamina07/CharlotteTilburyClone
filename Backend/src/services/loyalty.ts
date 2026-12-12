import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/app-error.js";

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

// ---- Qaydalar (bir yerdə dəyiş) ----
// coin sayı -> endirim (sent). 1$ = 1 coin qazanılır.
export const COIN_DISCOUNTS: Record<number, number> = { 0: 0, 150: 500, 300: 1000 };

export const TIERS = [
  { name: "ROSE_GOLD", minCents: 40000 },
  { name: "SILVER", minCents: 15000 },
] as const;

export type Tier = "BASE" | "SILVER" | "ROSE_GOLD";

// ---- Təmiz funksiyalar ----
export function coinDiscountFor(coins: number): number {
  const v = COIN_DISCOUNTS[coins];
  if (v === undefined) throw new AppError(400, "INVALID_COIN_AMOUNT", "Coins must be 0, 150 or 300");
  return v;
}

export function coinsToEarn(totalCents: number): number {
  return Math.floor(totalCents / 100);
}

export function tierFor(spentCents: number): Tier {
  for (const t of TIERS) if (spentCents >= t.minCents) return t.name;
  return "BASE";
}

export function hasFreeShipping(tier: Tier): boolean {
  return tier !== "BASE";
}

// ---- Bazaya toxunanlar ----
export async function getSpentLast365(db: Tx, userId: number): Promise<number> {
  const since = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
  const r = await db.order.aggregate({
    where: { userId, status: "PAID", createdAt: { gte: since } },
    _sum: { totalCents: true },
  });
  return r._sum.totalCents ?? 0;
}

export async function getTier(db: Tx, userId: number): Promise<Tier> {
  return tierFor(await getSpentLast365(db, userId));
}

// Sifariş yaradılandan SONRA çağır (order.id lazımdır). Çatmırsa 422 -> transaction rollback.
export async function redeemCoins(tx: Tx, userId: number, coins: number, orderId: number) {
  if (coins === 0) return;
  const r = await tx.user.updateMany({
    where: { id: userId, coinBalance: { gte: coins } }, // atomik yoxlama
    data: { coinBalance: { decrement: coins } },
  });
  if (r.count === 0) throw new AppError(422, "INSUFFICIENT_COINS", "Not enough coins");
  await tx.loyaltyTransaction.create({ data: { userId, orderId, type: "REDEEM", coins: -coins } });
}

// pay zamanı (PENDING -> PAID)
export async function earnCoins(tx: Tx, userId: number, orderId: number, totalCents: number) {
  const coins = coinsToEarn(totalCents);
  if (coins <= 0) return;
  const already = await tx.loyaltyTransaction.findFirst({ where: { orderId, type: "EARN" } });
  if (already) return; // təkrar qazanmaq olmaz
  await tx.user.update({ where: { id: userId }, data: { coinBalance: { increment: coins } } });
  await tx.loyaltyTransaction.create({ data: { userId, orderId, type: "EARN", coins } });
}

// cancel zamanı
export async function refundCoins(tx: Tx, orderId: number) {
  const redeem = await tx.loyaltyTransaction.findFirst({ where: { orderId, type: "REDEEM" } });
  if (!redeem) return;
  const refunded = await tx.loyaltyTransaction.findFirst({ where: { orderId, type: "REFUND" } });
  if (refunded) return;
  const coins = -redeem.coins;
  await tx.user.update({ where: { id: redeem.userId }, data: { coinBalance: { increment: coins } } });
  await tx.loyaltyTransaction.create({
    data: { userId: redeem.userId, orderId, type: "REFUND", coins },
  });
}

// ---- GET /loyalty ----
export async function getSummary(userId: number) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { coinBalance: true },
  });
  const spent = await getSpentLast365(prisma, userId);
  const tier = tierFor(spent);
  const next = [...TIERS].reverse().find((t) => t.minCents > spent) ?? null;
  return {
    coinBalance: user.coinBalance,
    tier,
    spentLast365Cents: spent,
    freeShipping: hasFreeShipping(tier),
    nextTier: next ? { name: next.name, remainingCents: next.minCents - spent } : null,
  };
}

export async function listTransactions(userId: number, page: number, limit: number) {
  const [data, total] = await Promise.all([
    prisma.loyaltyTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.loyaltyTransaction.count({ where: { userId } }),
  ]);
  return { data, page, limit, total };
}
