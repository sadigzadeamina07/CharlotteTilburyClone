import bcrypt from "bcrypt"
import { prisma } from "../lib/prisma.js"
import { AppError } from "../errors/app-error.js"
import type { RegisterInput } from "../schemas/auth.schema.js"
export const register = async (input: RegisterInput) => {
    const existing = await prisma.user.findUnique({
        where: {
            email: input.Email
        }
    })
    if (existing) {
        throw new AppError(409, "EMAIL_TAKEN", "Email already in use")

    }
    const passwordHash = await bcrypt.hash(input.password, 10)
    return prisma.user.create({
        data: {
            email: input.Email,
            firstName: input.firstName,
            lastName: input.lastName,
            passwordHash
        },
        select: { id: true, email: true, firstName: true, lastName: true, role: true }
    })
}