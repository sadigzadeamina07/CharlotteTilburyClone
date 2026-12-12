import type { Request, Response } from "express";
import { createCouponSchema, previewCouponQuerySchema } from "../schemas/coupon.schema.js";
import * as couponService from "../services/coupon.service.js";
import { previewCoupon } from "../services/coupon-apply.js";
import { prisma } from "../lib/prisma.js";

export const create = async (req: Request, res: Response) => {
  const input = createCouponSchema.parse(req.body);
  const coupon = await couponService.createCoupon(input);
  res.status(201).json({ data: coupon });
};

export const list = async (_req: Request, res: Response) => {
  const coupons = await couponService.listCoupons();
  res.status(200).json({ data: coupons });
};

// GET /coupons/preview?code=DARLING15: səbətin cəminə görə endirimi göstərir, kuponu "işlətmir"
export const preview = async (req: Request, res: Response) => {
  const { code } = previewCouponQuerySchema.parse(req.query);
  const items = await prisma.cartItem.findMany({
    where: { userId: req.user!.userId },
    include: { products: true },
  });
  const subtotalCents = items.reduce((sum, i) => sum + i.products.price * i.quantity, 0);
  const result = await previewCoupon(prisma, code, subtotalCents);
  res.status(200).json({ data: { ...result, subtotalCents } });
};
