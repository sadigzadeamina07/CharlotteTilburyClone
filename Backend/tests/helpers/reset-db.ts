import {prisma} from "../../src/lib/prisma.js"
export const resetDb=async()=>{
    await prisma.orderItem.deleteMany()
    await prisma.order.deleteMany()
    await prisma.wishlistItem.deleteMany()
    await prisma.cartItem.deleteMany()
    await prisma.product.deleteMany()
    await prisma.category.deleteMany()
    await prisma.user.deleteMany()
}