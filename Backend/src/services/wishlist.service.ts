import { prisma } from "../lib/prisma.js"
import { AppError } from "../errors/app-error.js"
import type { addtoWishlistInput } from "../schemas/wishlist.schema.js"
export async function addToWishlist(userId: number, input: addtoWishlistInput) {
    const product = await prisma.product.findUnique({ where: { id: input.productId } })
    if (!product) throw new AppError(404, "NOT_FOUND", "PRODUCT NOT FOUND")
    const existing = await prisma.wishlistItem.findUnique({
        where: { userId_productId: { userId, productId: input.productId } }
    })
    if (existing) throw new AppError(409, "ALREADY_IN_WISHLIST", "product already  in wishlist")
        return prisma.wishlistItem.create({
    data: {userId,productId:input.productId}})
}
export async function getWishList(userId:number){
    return prisma.wishlistItem.findMany({
        where:{userId},
        include:{product:true},
        orderBy:{createdAt:"desc"}
    })
}
export async function removeFromWishlist(userId:number,id:number) {
    const result=await prisma.wishlistItem.deleteMany({where:{id,userId}})
    if(result.count===0) throw new AppError(404,"NOT_FOUND","Wishlist item not found")
    
}