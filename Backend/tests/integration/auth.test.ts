import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/lib/prisma.js";

describe("POST /auth/register", () => {
    beforeEach(async () => {
        await prisma.user.deleteMany()
    })
    it("creates a user and returns 201", async () => {
        const res = (await request(app).post("/auth/register").send({
            email: "a@test.com",
            firstName: "Nermin",
            lastName: "Test",
            password: "String#Pass123"
        }))
        expect(res.status).toBe(201)
        expect(res.body.data.email).toBe("a@test.com")
        expect(res.body.data.passwordHash).toBeUndefined()
    })
    it("returns 409 when email is already taken", async () => {
        const body = {
            email: "a@test.com",
            firstName: "Amina",
            lastName: "Test",
            password: "Strong#Pass123",
        }
        await request(app).post("/auth/register").send(body)
        const res = (await request(app).post("/auth/register").send(body))
        expect(res.status).toBe(409)
        expect(res.body.error.code).toBe("EMAIL_TAKEN")
    })
    it("resturns 400 for a weak password", async () => {
        const res = (await request(app).post("/auth/register").send({
            email: "b@test.com",
            firstName: "Amina",
            lastName: "Test",
            password: "abc"
        }))
        expect(res.status).toBe(400)
        expect(res.body.error.code).toBe("VALIDATION_ERROR")
    })
})
describe("auth login and me", () => {
    const user = {
        email: "login@email.com",
        firstName: "Amina",
        lastName: "Test",
        password: "Strong#Pass123",
    }
    beforeEach(async () => {
        await prisma.user.deleteMany()
        await request(app).post("/auth/register").send(user)
    })
    it("logs in and returns  a token", async () => {
        const res = await request(app)
            .post("/auth/login")
            .send({ email: user.email, password: user.password })
        expect(res.status).toBe(200)
        expect(res.body.data.token).toBeDefined()
    })
    it("returns 401 for a wrong password", async () => {
        const res = await request(app)
            .post("/auth/login")
            .send({ email: user.email, password: "Wrong#Pass999" })
        expect(res.status).toBe(401)
        expect(res.body.error.code).toBe("INVALID_CREDENTIALS")
    })
    it("returns 401 for /auth/me without a token", async () => {
        const res = await request(app).get("/auth/me")
        expect(res.status).toBe(401)
    })
    it("returns the user for /auth/me with a valid token", async () => {
        const login = await request(app)
            .post("/auth/login")
            .send({
                email: user.email,
                password: user.password,

            })
        const token = login.body.data.token
        const res = await request(app)
            .get("/auth/me")
            .set("Authorization", `Bearer ${token}`)
        expect(res.status).toBe(200)
        expect(res.body.data.email).toBe(user.email)
    })
})
