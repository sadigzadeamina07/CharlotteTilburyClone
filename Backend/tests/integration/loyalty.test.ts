import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/lib/prisma.js";
import { coinDiscountFor, coinsToEarn, tierFor, hasFreeShipping } from "../../src/services/loyalty.js";
import { resetDb } from "../helpers/reset-db.js";
import { makeToken } from "../helpers/auth.js";
import { seedProduct, ADDRESS } from "../helpers/seed.js";

describe("loyalty rules (pure)", () => {
  it("tierFor uses the thresholds", () => {
    expect(tierFor(14999)).toBe("BASE");
    expect(tierFor(15000)).toBe("SILVER");
    expect(tierFor(39999)).toBe("SILVER");
    expect(tierFor(40000)).toBe("ROSE_GOLD");
  });

  it("free shipping only for SILVER and above", () => {
    expect(hasFreeShipping("BASE")).toBe(false);
    expect(hasFreeShipping("SILVER")).toBe(true);
    expect(hasFreeShipping("ROSE_GOLD")).toBe(true);
  });

  it("coins: 1$ = 1 coin (rounded down), discounts for 0/150/300", () => {
    expect(coinsToEarn(6499)).toBe(64);
    expect(coinDiscountFor(0)).toBe(0);
    expect(coinDiscountFor(150)).toBe(500);
    expect(coinDiscountFor(300)).toBe(1000);
    expect(() => coinDiscountFor(100)).toThrow();
  });
});

async function placeOrder(token: string, productId: number, qty: number, extra: object = {}) {
  await request(app)
    .post("/cart")
    .set("Authorization", `Bearer ${token}`)
    .send({ productId, quantity: qty });
  return request(app)
    .post("/orders")
    .set("Authorization", `Bearer ${token}`)
    .send({ shippingAddress: ADDRESS, ...extra });
}
const pay = (token: string, id: number) =>
  request(app).post(`/orders/${id}/pay`).set("Authorization", `Bearer ${token}`);
const balance = async (email: string) =>
  (await prisma.user.findUniqueOrThrow({ where: { email } })).coinBalance;

describe("loyalty endpoints + order integration", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("GET /loyalty requires auth", async () => {
    expect((await request(app).get("/loyalty")).status).toBe(401);
  });

  it("GET /loyalty starts at BASE with 0 coins", async () => {
    const t = await makeToken("u@test.com", "USER");
    const res = await request(app).get("/loyalty").set("Authorization", `Bearer ${t}`);
    expect(res.body.data).toMatchObject({ coinBalance: 0, tier: "BASE", freeShipping: false });
    expect(res.body.data.nextTier.name).toBe("SILVER");
  });

  it("paying an order earns coins and logs an EARN transaction", async () => {
    const { product } = await seedProduct(); // 3200
    const t = await makeToken("u@test.com", "USER");
    const order = await placeOrder(t, product.id, 2); // 6400, pulsuz çatdırılma
    await pay(t, order.body.data.id);
    expect(await balance("u@test.com")).toBe(64);

    const tx = await request(app).get("/loyalty/transactions").set("Authorization", `Bearer ${t}`);
    expect(tx.body.total).toBe(1);
    expect(tx.body.data[0]).toMatchObject({ type: "EARN", coins: 64 });
  });

  it("useCoins=150 gives 500 cents off and spends the coins", async () => {
    const { product } = await seedProduct();
    const t = await makeToken("u@test.com", "USER");
    await prisma.user.update({ where: { email: "u@test.com" }, data: { coinBalance: 200 } });
    const res = await placeOrder(t, product.id, 1, { useCoins: 150 }); // 3200 - 500 + 599
    expect(res.status).toBe(201);
    expect(res.body.data.totalCents).toBe(3299);
    expect(await balance("u@test.com")).toBe(50);
  });

  it("returns 422 INSUFFICIENT_COINS and rolls back stock", async () => {
    const { product } = await seedProduct();
    const t = await makeToken("u@test.com", "USER");
    await prisma.user.update({ where: { email: "u@test.com" }, data: { coinBalance: 100 } });
    const res = await placeOrder(t, product.id, 1, { useCoins: 150 });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("INSUFFICIENT_COINS");
    expect((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).stock).toBe(10);
  });

  it("returns 400 for coin amounts other than 0/150/300", async () => {
    const { product } = await seedProduct();
    const t = await makeToken("u@test.com", "USER");
    const res = await placeOrder(t, product.id, 1, { useCoins: 100 });
    expect(res.status).toBe(400);
  });

  it("cancelling refunds the redeemed coins", async () => {
    const { product } = await seedProduct();
    const t = await makeToken("u@test.com", "USER");
    await prisma.user.update({ where: { email: "u@test.com" }, data: { coinBalance: 200 } });
    const order = await placeOrder(t, product.id, 1, { useCoins: 150 });
    await request(app).post(`/orders/${order.body.data.id}/cancel`).set("Authorization", `Bearer ${t}`);
    expect(await balance("u@test.com")).toBe(200);
  });

  it("SILVER tier (>= 15000 paid) gets free shipping", async () => {
    const big = await seedProduct({ price: 15000 });
    const cheap = await seedProduct({ price: 3200 });
    const t = await makeToken("u@test.com", "USER");

    const first = await placeOrder(t, big.product.id, 1);
    await pay(t, first.body.data.id);
    const summary = await request(app).get("/loyalty").set("Authorization", `Bearer ${t}`);
    expect(summary.body.data.tier).toBe("SILVER");

    const second = await placeOrder(t, cheap.product.id, 1);
    expect(second.body.data.totalCents).toBe(3200); // 599 çatdırılma yoxdur
  });

  it("BASE tier still pays 599 shipping under 5000", async () => {
    const { product } = await seedProduct();
    const t = await makeToken("u@test.com", "USER");
    const res = await placeOrder(t, product.id, 1);
    expect(res.body.data.totalCents).toBe(3799);
  });

  it("order accepts addressId and snapshots the address", async () => {
    const { product } = await seedProduct();
    const t = await makeToken("u@test.com", "USER");
    const addr = await request(app)
      .post("/addresses")
      .set("Authorization", `Bearer ${t}`)
      .send({ ...ADDRESS, city: "Sumqayit" });
    await request(app)
      .post("/cart")
      .set("Authorization", `Bearer ${t}`)
      .send({ productId: product.id, quantity: 1 });
    const res = await request(app)
      .post("/orders")
      .set("Authorization", `Bearer ${t}`)
      .send({ addressId: addr.body.data.id });
    expect(res.status).toBe(201);
    expect(res.body.data.shippingAddress.city).toBe("Sumqayit");
  });

  it("order with someone else's addressId returns 404", async () => {
    const { product } = await seedProduct();
    const owner = await makeToken("o@test.com", "USER");
    const other = await makeToken("x@test.com", "USER");
    const addr = await request(app).post("/addresses").set("Authorization", `Bearer ${owner}`).send(ADDRESS);
    await request(app)
      .post("/cart")
      .set("Authorization", `Bearer ${other}`)
      .send({ productId: product.id, quantity: 1 });
    const res = await request(app)
      .post("/orders")
      .set("Authorization", `Bearer ${other}`)
      .send({ addressId: addr.body.data.id });
    expect(res.status).toBe(404);
  });
});
