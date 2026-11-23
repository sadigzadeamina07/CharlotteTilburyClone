import { app } from "../../src/app.js"
import request from "supertest"
import { prisma } from "../../src/lib/prisma.js"
export const madeToken = async (email: string, role: "USER" | "ADMIN" = "USER") => {
    await request(app).post("/auth/register").send({
        email,
        firstName: "Test",
        lastName: "User",
        password: "Strong#Pass123",

    })
    await prisma.user.update({ where: { email }, data: { role } })
    const login = await request(app)
        .post("/auth/login")
        .send({ email, password: "Strong#Pass123" })
    return login.body.data.token as string

}