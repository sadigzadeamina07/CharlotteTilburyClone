import {prisma} from "../lib/prisma.js"
import { AppError } from "../errors/app-error.js"
import type {CreateProductInput ,ListProductQuery, UpdateProductInput} from "../schemas/product.schema.js"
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
                isActive:true,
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
export async function getProductById(id:number) {
const product = await prisma.product.findFirst({ where: { id, isActive: true } })
    if(!product) throw new AppError(404,"NOT_FOUND","Product not found")
    return product
}
export async function deactivateProduct(id:number) {
    const result=await prisma.product.updateMany({
        where:{id,isActive:true},
        data:{isActive:false}
    })
    if(result.count===0) throw new AppError(404,"NOT_FOUND","Product not  found")
}
export async function UpdateProduct(id:number,input:UpdateProductInput){
    const product =await prisma.product.findFirst({where:{id,isActive:true}})
if(!product) throw new AppError(404,"NOT_FOUND","Product not found")
    if(input.categoryId!==undefined){
        const category= await prisma.category.findUnique({where:{id:input.categoryId}})
     if(!category) throw new AppError(404,"NOT_FOUND","Category not found")
    }
  return prisma.product.update({where:{id},data:input})
}