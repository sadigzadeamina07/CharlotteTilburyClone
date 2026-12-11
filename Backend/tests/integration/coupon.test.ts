import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { resetDb } from "../helpers/reset-db.js";
import { madeToken } from "../helpers/auth.js";

describe("Coupons", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("ADMIN kupon yaradır, kod böyük hərfə çevrilir → 201", async () => {
    const token = await madeToken("admin@test.com", "ADMIN");
    const res = await request(app)
      .post("/coupons")
      .set("Authorization", `Bearer ${token}`)
      .send({ code: "save10", type: "PERCENT", value: 10 });

    expect(res.status).toBe(201);
    expect(res.body.data.code).toBe("SAVE10");
  });

  it("USER kupon yarada bilməz → 403", async () => {
    const token = await madeToken("user@test.com", "USER");
    const res = await request(app)
      .post("/coupons")
      .set("Authorization", `Bearer ${token}`)
      .send({ code: "SAVE10", type: "PERCENT", value: 10 });

    expect(res.status).toBe(403);
  });

  it("eyni kod ikinci dəfə → 409", async () => {
    const token = await madeToken("admin@test.com", "ADMIN");
    const body = { code: "SAVE10", type: "PERCENT", value: 10 };
    await request(app).post("/coupons").set("Authorization", `Bearer ${token}`).send(body);
    const res = await request(app)
      .post("/coupons")
      .set("Authorization", `Bearer ${token}`)
      .send(body);

    expect(res.status).toBe(409);
  });

  it("PERCENT 150 → 400", async () => {
    const token = await madeToken("admin@test.com", "ADMIN");
    const res = await request(app)
      .post("/coupons")
      .set("Authorization", `Bearer ${token}`)
      .send({ code: "BIG", type: "PERCENT", value: 150 });

    expect(res.status).toBe(400);
  });
});
