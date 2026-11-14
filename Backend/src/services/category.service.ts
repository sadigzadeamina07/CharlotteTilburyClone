import {prisma} from "../lib/prisma.js"
import { AppError } from "../errors/app-error.js"
import type {CreateCategoryInput } from "../schemas/category.schema.js"
export const createCategory=async (input: CreateCategoryInput)=>{
const existing=await prisma.category.findUnique({where:{name:input.name}})
if(existing){
    throw new AppError(409,"CATEGORY_EXISTS","Category already exists")
}
return prisma.category.create({data:input})

}
export const  listCategories=()=>
    prisma.category.findMany({orderBy:{name:"asc"}})