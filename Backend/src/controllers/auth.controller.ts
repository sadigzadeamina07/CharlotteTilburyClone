import type { Request,Response } from "express";
 import * as authService from "../services/auth.service.js"
 export const register=async (req:Request,res:Response)=>{
    const user=await authService.register(req.body)
    res.status(201).json({data:user})
 }