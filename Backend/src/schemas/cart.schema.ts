import { z } from "zod";

export const addToCartSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive().max(99),
});

export const updateCartSchema = z.object({
  quantity: z.number().int().positive().max(99),
});
export const updareCartItemSchema=z.object({
  quantity:z.number().int().min(1).max(10)
})
export type UpdateCartItemInput=z.infer <typeof updareCartItemSchema>

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartInput = z.infer<typeof updateCartSchema>;