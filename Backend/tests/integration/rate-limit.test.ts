import { describe, it, expect } from "vitest";
import express from "express";
import request from "supertest";
import { createLimiter } from "../../src/lib/rate-limit.js";

describe("rate limiter", () => {
  it("returns 429 in the unified error format after the limit", async () => {
    const mini = express();
    mini.use("/x", createLimiter({ windowMs: 60_000, max: 2 }));
    mini.get("/x", (_req, res) => {
      res.json({ ok: true });
    });

    expect((await request(mini).get("/x")).status).toBe(200);
    expect((await request(mini).get("/x")).status).toBe(200);
    const res = await request(mini).get("/x");
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe("RATE_LIMITED");
  });
});
