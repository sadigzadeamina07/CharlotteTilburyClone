import type { Request,Response } from "express";
import * as productService from "../services/product.services.js"
import { listProductQuerySchema } from "../schemas/product.schema.js";
export const create=async (req:Request,res:Response)=>{
    const product=await productService.createProduct(req.body)
    res.status(201).json({data:product})

}
export const list =async (req:Request,res:Response)=>{
    const query=listProductQuerySchema.parse(req.query)
    const result=await productService.listProducts(query)
    res.json(result)
}