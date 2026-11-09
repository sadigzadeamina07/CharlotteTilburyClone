import type { Request,Response, NextFunction } from "express";
import { verifyToken } from "../lib/jwt.js";
import  {AppError } from "../errors/app-error.js"
declare global {
    namespace Express{
        interface Request{
            user?: {userId:number 
                role:string
            }
        }
    }
}
export const auth= (req:Request,_res:Response, next:NextFunction)=>{
    const header=req.headers.authorization;
    if(!header?.startsWith("Bearer ")){
        throw new AppError(401,"UNAUTHORIZED" , "Missing token")
    }
    try{
req.user=verifyToken(header.slice(7))
    }
    catch{
         throw new AppError(401,"UNAUTHORIZED" ," Invalid or expired token"  )
    }
    next()
}