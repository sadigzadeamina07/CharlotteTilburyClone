import {prisma} from "../../src/lib/prisma.js"
export const resetDb=async()=>{
    await prisma.product.deleteMany()
    await prisma.category.deleteMany()
    await prisma.user.deleteMany()
}