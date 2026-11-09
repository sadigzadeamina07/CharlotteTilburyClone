import { email, z } from "zod"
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

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput=z.infer<typeof loginSchema>