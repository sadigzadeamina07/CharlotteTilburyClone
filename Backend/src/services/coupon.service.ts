import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/app-error.js";
import type { CreateCouponInput } from "../schemas/coupon.schema.js";

export async function createCoupon(input: CreateCouponInput) {
  const existing = await prisma.coupon.findUnique({ where: { code: input.code } });
  if (existing) throw new AppError(409, "COUPON_EXISTS", "Coupon code already exists");

  return prisma.coupon.create({ data: input });
}

export async function listCoupons() {
  return prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
}
