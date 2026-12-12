import { z } from "zod";
import { useCoinsSchema } from "./loyalty.js";

const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().min(2).max(20),
  country: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional(),
});

export const createOrderSchema = z
  .object({
    // ya body-də ünvan, ya da saxlanmış ünvanın id-si
    shippingAddress: shippingAddressSchema.optional(),
    addressId: z.number().int().positive().optional(),
    couponCode: z.string().trim().min(1).max(30).optional(),
    // 0 / 150 / 300 coin
    useCoins: useCoinsSchema.optional(),
  })
  .refine((o) => o.shippingAddress !== undefined || o.addressId !== undefined, {
    error: "shippingAddress or addressId is required",
  });

export const listOrderQuerySchema = z.object({
  status: z.enum(["PENDING", "PAID", "CANCELLED"]).optional(),
  sort: z.enum(["createdAt", "totalCents"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type ListOrderQuery = z.infer<typeof listOrderQuerySchema>;
