import bcrypt from "bcrypt"
import { prisma } from "../lib/prisma.js"
import { AppError } from "../errors/app-error.js"
import type {  changePasswordInput, LoginInput, RegisterInput, UpdateMeInput } from "../schemas/auth.schema.js"
import { signToken } from "../lib/jwt.js"
import { sendLoginMail } from "../lib/mail.js"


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
    sendLoginMail(user.email, user.firstName)
    return {
        token,
        user:{id:user.id,email:user.email , firstname:user.firstName ,lastname:user.lastName,role:user.role}
    }
}
export const  getMe= async (userId:number)=>{
    const user=await prisma.user.findUnique({
        where:{id:userId},
       select: { id: true, email: true, firstName: true, lastName: true, role: true }
    })
    if(!user){
        throw new AppError(404,"NOT_FOUND" ,"User not found")

    }
    return user
}
export const updateMe=async (userId:number, input:UpdateMeInput)=>{
return prisma.user.update({
    where :{id:userId},
    data:input,
    select :{id:true,email:true,firstName:true,lastName:true,role:true}
})
}
export const ChangePassword=async (userId:number, input:changePasswordInput)=>{
const user= await prisma.user.findUnique({where :{id:userId}})
if(!user || !(await bcrypt.compare(input.currentPassword ,user.passwordHash))){
    throw new AppError(401,"INVALID_CREDENTIAL","Current passwordd is incorrect")
}
const passwordHash=await bcrypt.hash(input.newPassword,10)
await prisma.user.update({
    where:
    {
        id:userId
    },
    data:{passwordHash}
})

}