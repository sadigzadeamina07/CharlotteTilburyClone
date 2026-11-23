
import {Request,Response} from "express"
import * as cartService from "../services/cart.service.js"
import { idParamSchema } from "../schemas/common.schema.js"
export const add= async (req:Request,res:Response)=>{
    const item=await cartService.addToCart(req.user!.userId,req.body
    )
    res.status(201).json({data:item})
}
export const list=async (req:Request,res:Response)=>{
    const cart=await cartService.getCart(req.user!.userId)
    res.json({data:cart})
}
export const remove=async (req:Request,res:Response)=>{
    const {id}=idParamSchema.parse(req.params)
    await cartService.removeFromCart(req.user!.userId,id)
    res.status(204).send()
}