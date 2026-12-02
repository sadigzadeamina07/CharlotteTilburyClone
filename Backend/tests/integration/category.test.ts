import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/lib/prisma.js";
import { madeToken } from "../helpers/auth.js";
import { resetDb } from "../helpers/reset-db.js";
describe("Categories", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("GET /categories hamıya açıqdır (200)", async () => {
    await prisma.category.create({ data: { name: "Lips" } });

    const res = await request(app).get("/categories");

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  it("ADMIN kateqoriya yaradır (201)", async () => {
    const token = await madeToken("admin@test.com", "ADMIN");

    const res = await request(app)
      .post("/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Eyes" });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe("Eyes");
  });

  it("USER kateqoriya yarada bilməz (403)", async () => {
    const token = await madeToken("user@test.com", "USER");

    const res = await request(app)
      .post("/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Eyes" });

    expect(res.status).toBe(403);
  });

  it("tokensiz yaratmaq olmaz (401)", async () => {
    const res = await request(app).post("/categories").send({ name: "Eyes" });

    expect(res.status).toBe(401);
  });

  it("eyni adlı kateqoriya 409 verir", async () => {
    const token = await madeToken("admin@test.com", "ADMIN");
    await prisma.category.create({ data: { name: "Eyes" } });

    const res = await request(app)
      .post("/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Eyes" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("CATEGORY_EXISTS");
  });
});