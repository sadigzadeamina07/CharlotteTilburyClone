import { email, z } from "zod"
const passwordRule=z
.string()
.min(10)
.regex(/[0-9]/,"Must contain a digit")
.regex(/[a-z]/ ,"Must contain a lowercase letter")
.regex(/[A-Z]/ ,"Must contain A LOWERCASE LETTER")
.regex(/[^A-Za-z0-9]/,"Must contain a special character")

export const registerSchema = z.object({
    email: z.email(),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    password: z
        .string()
        .min(10)
        .regex(/[0-9]/, "Must Contain a digit")
        .regex(/[a-z]/, " Must container a lowercase letter")
        .regex(/[A-Z]/, " Must container a UpperCase letter")
        .regex(/[^A-Za-z0-9]/, "Must contain a special character")
})
export const loginSchema=z.object({
    email:z.email(),
    password:z.string().min(1)
})
export const updateMeSchema=z.object({
    firstName:z.string().min(1).optional(),
    lastName:z.string().min(1).optional()
})
export const changePasswordSchema=z.object({
    currentPassword:z.string().min(1),
    newPassword:passwordRule
})
export type changePasswordInput=z.infer<typeof changePasswordSchema>
export type UpdateMeInput=z.infer<typeof updateMeSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput=z.infer<typeof loginSchema>