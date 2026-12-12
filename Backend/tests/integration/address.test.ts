import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { resetDb } from "../helpers/reset-db.js";
import { makeToken } from "../helpers/auth.js";

const body = {
  fullName: "Amina S",
  line1: "1 Main St",
  city: "Baku",
  postalCode: "AZ1000",
  country: "Azerbaijan",
};

describe("addresses", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("requires auth", async () => {
    expect((await request(app).get("/addresses")).status).toBe(401);
  });

  it("first address becomes default, new default replaces it", async () => {
    const t = await makeToken("a@test.com", "USER");
    const a1 = await request(app).post("/addresses").set("Authorization", `Bearer ${t}`).send(body);
    expect(a1.status).toBe(201);
    expect(a1.body.data.isDefault).toBe(true);

    const a2 = await request(app)
      .post("/addresses")
      .set("Authorization", `Bearer ${t}`)
      .send({ ...body, city: "Ganja", isDefault: true });
    expect(a2.body.data.isDefault).toBe(true);

    const list = await request(app).get("/addresses").set("Authorization", `Bearer ${t}`);
    expect(list.body.data.filter((a: { isDefault: boolean }) => a.isDefault)).toHaveLength(1);
    expect(list.body.data[0].id).toBe(a2.body.data.id);
  });

  it("returns 400 for invalid body", async () => {
    const t = await makeToken("a@test.com", "USER");
    const res = await request(app)
      .post("/addresses")
      .set("Authorization", `Bearer ${t}`)
      .send({ fullName: "" });
    expect(res.status).toBe(400);
  });

  it("returns 404 when touching another user's address", async () => {
    const owner = await makeToken("owner@test.com", "USER");
    const other = await makeToken("other@test.com", "USER");
    const created = await request(app)
      .post("/addresses")
      .set("Authorization", `Bearer ${owner}`)
      .send(body);
    const id = created.body.data.id;

    const patch = await request(app)
      .patch(`/addresses/${id}`)
      .set("Authorization", `Bearer ${other}`)
      .send({ city: "Hack" });
    const del = await request(app).delete(`/addresses/${id}`).set("Authorization", `Bearer ${other}`);
    expect(patch.status).toBe(404);
    expect(del.status).toBe(404);
  });

  it("deleting the default promotes another address", async () => {
    const t = await makeToken("a@test.com", "USER");
    const a1 = await request(app).post("/addresses").set("Authorization", `Bearer ${t}`).send(body);
    await request(app).post("/addresses").set("Authorization", `Bearer ${t}`).send({ ...body, city: "Ganja" });

    const del = await request(app)
      .delete(`/addresses/${a1.body.data.id}`)
      .set("Authorization", `Bearer ${t}`);
    expect(del.status).toBe(204);
    const list = await request(app).get("/addresses").set("Authorization", `Bearer ${t}`);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].isDefault).toBe(true);
  });

  it("returns 422 after 10 addresses", async () => {
    const t = await makeToken("a@test.com", "USER");
    for (let i = 0; i < 10; i++) {
      await request(app).post("/addresses").set("Authorization", `Bearer ${t}`).send(body);
    }
    const res = await request(app).post("/addresses").set("Authorization", `Bearer ${t}`).send(body);
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("ADDRESS_LIMIT");
  });
});
