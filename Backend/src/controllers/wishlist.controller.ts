import type { Request, Response } from "express";
import * as wishlistService from "../services/wishlist.service.js"
import { idParamSchema } from "../schemas/common.schema.js";
export async function add(req:Request,res:Response){
    const item=await wishlistService.addToWishlist(req.user!.userId,req.body)
    res.status(201).json({data:item})
}

export async function list(req:Request,res:Response){

    const items=await wishlistService.getWishList(req.user!.userId)
    res.json({data:items})
}
export async function  remove(req:Request,res:Response) {
    const {id}=idParamSchema.parse(req.params)
    await wishlistService.removeFromWishlist(req.user!.userId,id)
    res.status(204).send()
}