import { z } from "zod";

export const updateProductSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    description: z.string().trim().max(2000),
    price: z.number().int().positive(),
    stock: z.number().int().min(0),
    categoryId: z.number().int().positive(),
    isActive: z.boolean(),
  })
  .partial()
  .refine((o) => Object.keys(o).length > 0, { error: "At least one field is required" });

export type UpdateProductInput = z.infer<typeof updateProductSchema>;
