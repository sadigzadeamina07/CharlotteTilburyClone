import {prisma} from "../lib/prisma.js"
import { AppError } from "../errors/app-error.js"
import type { addToCartInput } from "../schemas/cart.schema.js"
export async function addToCart(userId:number,input:addToCartInput){
    const product =await prisma.product.findUnique({
       where:{id:input.prodcutId} 
    })
    if(!product){
        throw new AppError(404,"NOT_FOUND","Product not found")

    }
return prisma.cartItem.upsert({
    where:{
        userId_productId:{userId,productId:input.prodcutId},
    },
    update:{quantity : {increment : input.prodcutId}},
    create:{userId,productId:input.prodcutId,quantity:input.quantity}

})
}