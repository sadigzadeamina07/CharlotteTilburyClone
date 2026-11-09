import bcrypt from "bcrypt"
import { prisma } from "../lib/prisma.js"
import { AppError } from "../errors/app-error.js"
import type { LoginInput, RegisterInput } from "../schemas/auth.schema.js"
import { input } from "zod"
import { signToken } from "../lib/jwt.js"
export const register = async (input: RegisterInput) => {
    const existing = await prisma.user.findUnique({
        where: {
            email: input.email
        }
    })
    if (existing) {
        throw new AppError(409, "EMAIL_TAKEN", "Email already in use")

    }
    const passwordHash = await bcrypt.hash(input.password, 10)
    return prisma.user.create({
        data: {
            email: input.email,
            firstName: input.firstName,
            lastName: input.lastName,
            passwordHash
        },
        select: { id: true, email: true, firstName: true, lastName: true, role: true }
    })
}
export const login=async (input :LoginInput)=>{
    const user= await prisma.user.findUnique({where: {email : input.email}})
    const ok=user && (await bcrypt.compare(input.password ,user.passwordHash))
    if(!user || !ok){
        throw new AppError (401, "INVALID_CREDENTIALS" ,"Invalid email or password")
    }
    const token =signToken(user.id,user.role)
    return {
        token,
        user:{id:user.id,email:user.email , firstname:user.firstName ,lastname:user.lastName,role:user.role}
    }
}
export const  getMe= async (userId:number)=>{
    const user=await prisma.user.findUnique({
        where:{id:userId},
        select:{id:true ,email:true,firstName:true,role:true}
    })
    if(!user){
        throw new AppError(404,"NOT_FOUND" ,"User not found")

    }
    return user
}
