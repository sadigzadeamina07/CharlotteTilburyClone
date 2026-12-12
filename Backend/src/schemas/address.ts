import { z } from "zod";

const base = z.object({
  fullName: z.string().trim().min(1).max(100),
  line1: z.string().trim().min(1).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(1).max(20),
  country: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional(),
  isDefault: z.boolean().optional(),
});

export const createAddressSchema = base;
export const updateAddressSchema = base
  .partial()
  .refine((o) => Object.keys(o).length > 0, { error: "At least one field is required" });

export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
