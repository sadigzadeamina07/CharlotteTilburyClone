import type { Request ,Response,NextFunction } from "express";
import { AppError } from "../errors/app-error.js";
export const requireRole=(...roles:string[])=>{
    (req:Request,_res:Response,next:NextFunction)=>{
        if(!req.user || !roles.includes(req.user.role)){
            throw new AppError(403,"Forbidden", "You do not have access")

        }
        next()
    }
}