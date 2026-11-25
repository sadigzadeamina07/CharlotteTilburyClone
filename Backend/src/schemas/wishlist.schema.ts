import z from "zod"
export const addtoWishlistSchema=z.object({
    productId:z.number().int().positive()
})
export type addtoWishlistInput=z.infer<typeof addtoWishlistSchema>