
import {Request,Response} from "express"
import * as cartService from "../services/cart.service.js"
import { idParamSchema } from "../schemas/common.schema.js"
import { updateCartSchema } from "../schemas/cart.schema.js"
export const add= async (req:Request,res:Response)=>{
    const item=await cartService.addToCart(req.user!.userId,req.body
    )
    res.status(201).json({data:item})
}
export const list=async (req:Request,res:Response)=>{
    const cart=await cartService.getCart(req.user!.userId)
    res.json({data:cart})
}

export async function updateItem(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const input = updateCartSchema.parse(req.body);
  const item = await cartService.updateCartItem(req.user!.userId, id, input);
  res.status(200).json({ data: item });
}
export const remove=async (req:Request,res:Response)=>{
    const {id}=idParamSchema.parse(req.params)
    await cartService.removeFromCart(req.user!.userId,id)
    res.status(204).send()
}