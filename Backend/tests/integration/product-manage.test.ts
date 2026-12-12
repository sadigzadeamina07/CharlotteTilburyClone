import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/lib/prisma.js";
import { resetDb } from "../helpers/reset-db.js";
import { makeToken } from "../helpers/auth.js";
import { seedProduct, ADDRESS } from "../helpers/seed.js";

describe("product/category management", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("GET /products/:id returns the product", async () => {
    const { product } = await seedProduct();
    const res = await request(app).get(`/products/${product.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(product.id);
  });

  it("GET /products/:id returns 404 for unknown id", async () => {
    const res = await request(app).get("/products/999999");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });

  it("PATCH /products/:id updates as ADMIN", async () => {
    const { product } = await seedProduct();
    const token = await makeToken("admin@test.com", "ADMIN");
    const res = await request(app)
      .patch(`/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ price: 4500, isActive: false });
    expect(res.status).toBe(200);
    expect(res.body.data.price).toBe(4500);
    expect(res.body.data.isActive).toBe(false);
  });

  it("PATCH /products/:id is forbidden for USER", async () => {
    const { product } = await seedProduct();
    const token = await makeToken("user@test.com", "USER");
    const res = await request(app)
      .patch(`/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ price: 1 });
    expect(res.status).toBe(403);
  });

  it("PATCH /products/:id returns 400 for empty body", async () => {
    const { product } = await seedProduct();
    const token = await makeToken("admin@test.com", "ADMIN");
    const res = await request(app)
      .patch(`/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({});
    expect(res.status).toBe(400);
  });

  it("DELETE /products/:id returns 204 when unused", async () => {
    const { product } = await seedProduct();
    const token = await makeToken("admin@test.com", "ADMIN");
    const res = await request(app)
      .delete(`/products/${product.id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(204);
    expect(await prisma.product.count()).toBe(0);
  });

  it("DELETE /products/:id returns 409 when product is in an order", async () => {
    const { product } = await seedProduct();
    const user = await makeToken("buyer@test.com", "USER");
    const admin = await makeToken("admin@test.com", "ADMIN");
    await request(app)
      .post("/cart")
      .set("Authorization", `Bearer ${user}`)
      .send({ productId: product.id, quantity: 1 });
    await request(app)
      .post("/orders")
      .set("Authorization", `Bearer ${user}`)
      .send({ shippingAddress: ADDRESS });
    const res = await request(app)
      .delete(`/products/${product.id}`)
      .set("Authorization", `Bearer ${admin}`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("PRODUCT_IN_USE");
  });

  it("PATCH /categories/:id returns 409 on duplicate name", async () => {
    const admin = await makeToken("admin@test.com", "ADMIN");
    const a = await prisma.category.create({ data: { name: "Lips" } });
    await prisma.category.create({ data: { name: "Eyes" } });
    const res = await request(app)
      .patch(`/categories/${a.id}`)
      .set("Authorization", `Bearer ${admin}`)
      .send({ name: "Eyes" });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("CATEGORY_EXISTS");
  });

  it("DELETE /categories/:id returns 409 when it has products", async () => {
    const { category } = await seedProduct();
    const admin = await makeToken("admin@test.com", "ADMIN");
    const res = await request(app)
      .delete(`/categories/${category.id}`)
      .set("Authorization", `Bearer ${admin}`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("CATEGORY_NOT_EMPTY");
  });

  it("DELETE /categories/:id returns 204 when empty", async () => {
    const admin = await makeToken("admin@test.com", "ADMIN");
    const c = await prisma.category.create({ data: { name: "Empty" } });
    const res = await request(app)
      .delete(`/categories/${c.id}`)
      .set("Authorization", `Bearer ${admin}`);
    expect(res.status).toBe(204);
  });
});
