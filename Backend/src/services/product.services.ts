import {prisma} from "../lib/prisma.js"
import { AppError } from "../errors/app-error.js"
import type {CreateProductInput, createProductSchema ,ListProductQuery,listProductQuerySchema} from "../schemas/product.schema.js"
export const createProduct=async (input:CreateProductInput)=>{
    const category=await  prisma.category.findUnique({where:{id:input.categoryId}})
    if(!category){
        throw new AppError(404,"NOT_FOUND","Category not found")
    }
    return prisma.product.create({
        data: {
            ...input,
            description: input.description ?? "",
        }
    })
}
export const listProducts=async (q:ListProductQuery)=>{
    const where={
        categoryId:q.categoryId,
        name:q.search ? {contains:q.search,mode:"insensitive" as const}:undefined,
        price: {gte:q.minPrice,lte:q.maxPrice}
    }
    const [data,total]=await Promise.all([
        prisma.product.findMany({
            where,
            orderBy: { [q.sort]: q.order },
            skip:(q.page-1)*q.limit,
            take:q.limit
        }),
        prisma.product.count({where})
    ])
    return {data,page:q.page,limit:q.limit,total}
}