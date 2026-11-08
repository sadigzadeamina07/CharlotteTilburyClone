import jwt , {type  SignOptions } from "jsonwebtoken"
import { env } from "../config/env.js"
export const signToken = (userId: number, role: string) =>
    jwt.sign({ role }, env.JWT_SECRET, {
        subject: String(userId),
        expiresIn: env.JWT_EXPIRES_IN   as SignOptions["expiresIn"]
    })
export const verifyToken = (token: string) => {
    const payload = jwt.verify(token, env.JWT_SECRET)
    if (typeof payload === "string" || !payload.sub) {
        throw new Error("Invalid token")
    }
    return { userId: Number(payload.sub), role: payload.role as string }
}