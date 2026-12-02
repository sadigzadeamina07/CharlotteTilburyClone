import { describe, it, expect, beforeEach } from "vitest"
import request from "supertest"
import { app } from "../../src/app.js"
import { prisma } from "../../src/lib/prisma.js"
import { resetDb } from "../helpers/reset-db.js"

const makeToken = async (email: string, role: "USER" | "ADMIN") => {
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

describe("categories", () => {
  beforeEach(async () => {
    await resetDb()
  })

  it("GET /categories is public (200)", async () => {
    await prisma.category.create({ data: { name: "Lips" } })

    const res = await request(app).get("/categories")

    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(1)
  })

  it("ADMIN creates a category (201)", async () => {
    const token = await makeToken("admin@test.com", "ADMIN")

    const res = await request(app)
      .post("/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Eyes" })

    expect(res.status).toBe(201)
    expect(res.body.data.name).toBe("Eyes")
  })

  it("USER cannot create a category (403)", async () => {
    const token = await makeToken("user@test.com", "USER")

    const res = await request(app)
      .post("/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Eyes" })

    expect(res.status).toBe(403)
  })

  it("request without a token gets 401", async () => {
    const res = await request(app).post("/categories").send({ name: "Eyes" })

    expect(res.status).toBe(401)
  })

  it("duplicate category name returns 409", async () => {
    const token = await makeToken("admin@test.com", "ADMIN")
    await prisma.category.create({ data: { name: "Eyes" } })

    const res = await request(app)
      .post("/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Eyes" })

    expect(res.status).toBe(409)
    expect(res.body.error.code).toBe("CATEGORY_EXISTS")
  })
})