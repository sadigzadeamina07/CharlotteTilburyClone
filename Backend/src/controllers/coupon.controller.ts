import type { Request, Response } from "express";
import { createCouponSchema } from "../schemas/coupon.schema.js";
import * as couponService from "../services/coupon.service.js";

export const create = async (req: Request, res: Response) => {
  const input = createCouponSchema.parse(req.body);
  const coupon = await couponService.createCoupon(input);
  res.status(201).json({ data: coupon });
};

export const list = async (_req: Request, res: Response) => {
  const coupons = await couponService.listCoupons();
  res.status(200).json({ data: coupons });
};
