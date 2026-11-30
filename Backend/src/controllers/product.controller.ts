import type { Request,Response } from "express";
import * as productService from "../services/product.services.js"
import { listProductQuerySchema } from "../schemas/product.schema.js";
import { idParamSchema } from "../schemas/common.schema.js";
export const create=async (req:Request,res:Response)=>{
    const product=await productService.createProduct(req.body)
    res.status(201).json({data:product})

}
export const list =async (req:Request,res:Response)=>{
    const query=listProductQuerySchema.parse(req.query)
    const result=await productService.listProducts(query)
    res.json(result)
}
export const getById = async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params)
    const product = await productService.getProductById(id)
    res.json({ data: product })
}

export async function remove(req:Request,res:Response) {
    const {id}=idParamSchema.parse(req.params)
    await productService.deactivateProduct(id)
    res.status(204).send()
} 
export async function update(req:Request,res:Response) {
    const {id}=idParamSchema.parse(req.params)
    res.json({data:await productService.UpdateProduct(id,req.body)})
}