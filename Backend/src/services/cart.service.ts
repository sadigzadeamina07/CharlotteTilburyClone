import { prisma } from "../lib/prisma.js"
import { AppError } from "../errors/app-error.js"
import type { addToCartInput } from "../schemas/cart.schema.js"
export async function addToCart(userId: number, input: addToCartInput) {
    const product = await prisma.product.findUnique({
        where: { id: input.productId }
    })
    if (!product) {
        throw new AppError(404, "NOT_FOUND", "Product not found")

    }
    return prisma.cartItem.upsert({
        where: {
            userId_productId: { userId, productId: input.productId },
        },
        update: { quantity: { increment: input.quantity } },
        create: { userId, productId: input.productId, quantity: input.quantity }

    })
}
export const getCart = async (userId: number) => {
    const items = await prisma.cartItem.findMany({
        where: { userId },
        include: { products: { select: { id: true, name: true, price: true, stock: true } } },
        orderBy: { createdAt: "asc" }
    })
    const subtotal = items.reduce((sum, i) => sum + i.products.price * i.quantity, 0)
    return { items, subtotal }
}
export const removeFromCart=async (userId:number,itemId:number)=>{
    const result=await prisma.cartItem.deleteMany({where:{id:itemId,userId}})
    if(result.count==0){
        throw new AppError(404,"NOT_FOUND","Cart item not found")
    }
}
