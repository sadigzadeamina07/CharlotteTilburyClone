import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { resetDb } from "../helpers/reset-db.js";
import { makeToken } from "../helpers/auth.js";

const profile = { skinType: "OILY", undertone: "WARM", shade: "MEDIUM", concerns: ["ACNE", "PORES"] };

describe("beauty profile", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("returns 404 before a profile exists", async () => {
    const t = await makeToken("a@test.com", "USER");
    const res = await request(app).get("/beauty-profile").set("Authorization", `Bearer ${t}`);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("PROFILE_NOT_FOUND");
  });

  it("PUT creates then replaces the profile", async () => {
    const t = await makeToken("a@test.com", "USER");
    const c = await request(app).put("/beauty-profile").set("Authorization", `Bearer ${t}`).send(profile);
    expect(c.status).toBe(200);
    expect(c.body.data.skinType).toBe("OILY");

    const u = await request(app)
      .put("/beauty-profile")
      .set("Authorization", `Bearer ${t}`)
      .send({ ...profile, skinType: "DRY", concerns: [] });
    expect(u.body.data.skinType).toBe("DRY");
    expect(u.body.data.id).toBe(c.body.data.id); // eyni sətir, yeni yaranmayıb
  });

  it("returns 400 for invalid enum or duplicate concerns", async () => {
    const t = await makeToken("a@test.com", "USER");
    const bad1 = await request(app)
      .put("/beauty-profile")
      .set("Authorization", `Bearer ${t}`)
      .send({ ...profile, skinType: "ALIEN" });
    const bad2 = await request(app)
      .put("/beauty-profile")
      .set("Authorization", `Bearer ${t}`)
      .send({ ...profile, concerns: ["ACNE", "ACNE"] });
    expect(bad1.status).toBe(400);
    expect(bad2.status).toBe(400);
  });

  it("profiles are per user", async () => {
    const a = await makeToken("a@test.com", "USER");
    const b = await makeToken("b@test.com", "USER");
    await request(app).put("/beauty-profile").set("Authorization", `Bearer ${a}`).send(profile);
    const res = await request(app).get("/beauty-profile").set("Authorization", `Bearer ${b}`);
    expect(res.status).toBe(404);
  });

  it("DELETE removes the profile", async () => {
    const t = await makeToken("a@test.com", "USER");
    await request(app).put("/beauty-profile").set("Authorization", `Bearer ${t}`).send(profile);
    expect((await request(app).delete("/beauty-profile").set("Authorization", `Bearer ${t}`)).status).toBe(204);
    expect((await request(app).get("/beauty-profile").set("Authorization", `Bearer ${t}`)).status).toBe(404);
  });
});
