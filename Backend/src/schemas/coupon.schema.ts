import { z } from "zod";

export const createCouponSchema = z
  .object({
    code: z.string().trim().min(3).max(30).transform((s) => s.toUpperCase()),
    type: z.enum(["PERCENT", "FIXED"]),
    value: z.number().int().positive(),
    minSubtotalCents: z.number().int().min(0).default(0),
    maxUses: z.number().int().positive().optional(),
    expiresAt: z.coerce.date().optional(),
  })
  .refine((d) => d.type !== "PERCENT" || d.value <= 100, {
    error: "PERCENT value must be between 1 and 100",
    path: ["value"],
  });

export type CreateCouponInput = z.infer<typeof createCouponSchema>;

export const previewCouponQuerySchema = z.object({
  code: z.string().trim().min(1).max(30),
});
