import type { Request,Response } from "express";
import * as categoryService from "../services/category.service.js"

export const create=async (req:Request,res:Response)=>{
    const category =await categoryService.createCategory(req.body)
    res.status(201).json({data:category})

}
export const list=async(_req:Request,res:Response)=>{
    const categories=await categoryService.listCategories()
    res.json({data:categories})
}