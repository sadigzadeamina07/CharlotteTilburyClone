import z from "zod";
export const addToCartSchema=z.object({
    prodcutId:z.number().int().positive(),
    quantity:z.number().int().min(1).max(99).default(1)
})
export type addToCartInput=z.infer<typeof addToCartSchema>