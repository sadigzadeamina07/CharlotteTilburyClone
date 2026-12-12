import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import fs from "node:fs";
import path from "node:path";
import { app } from "../../src/app.js";
import { UPLOAD_DIR } from "../../src/lib/upload.js";
import { resetDb } from "../helpers/reset-db.js";
import { makeToken } from "../helpers/auth.js";
import { seedProduct } from "../helpers/seed.js";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

describe("product image upload", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("uploads an image as ADMIN and saves imageUrl", async () => {
    const { product } = await seedProduct();
    const admin = await makeToken("admin@test.com", "ADMIN");
    const res = await request(app)
      .post(`/products/${product.id}/image`)
      .set("Authorization", `Bearer ${admin}`)
      .attach("image", PNG, { filename: "a.png", contentType: "image/png" });
    expect(res.status).toBe(200);
    expect(res.body.data.imageUrl).toMatch(/^\/uploads\/.+\.png$/);

    const file = path.join(UPLOAD_DIR, path.basename(res.body.data.imageUrl));
    expect(fs.existsSync(file)).toBe(true);
    fs.unlinkSync(file); // təmizlik
  });

  it("returns 403 for USER", async () => {
    const { product } = await seedProduct();
    const user = await makeToken("user@test.com", "USER");
    const res = await request(app)
      .post(`/products/${product.id}/image`)
      .set("Authorization", `Bearer ${user}`)
      .attach("image", PNG, { filename: "a.png", contentType: "image/png" });
    expect(res.status).toBe(403);
  });

  it("returns 400 for a non-image file", async () => {
    const { product } = await seedProduct();
    const admin = await makeToken("admin@test.com", "ADMIN");
    const res = await request(app)
      .post(`/products/${product.id}/image`)
      .set("Authorization", `Bearer ${admin}`)
      .attach("image", Buffer.from("hello"), { filename: "a.txt", contentType: "text/plain" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_FILE_TYPE");
  });

  it("returns 400 when no file is sent", async () => {
    const { product } = await seedProduct();
    const admin = await makeToken("admin@test.com", "ADMIN");
    const res = await request(app)
      .post(`/products/${product.id}/image`)
      .set("Authorization", `Bearer ${admin}`);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("FILE_REQUIRED");
  });
});
