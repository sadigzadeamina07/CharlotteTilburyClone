
import { describe, it, expect, beforeEach } from "vitest";
import { madeToken } from "../helpers/auth.js"
import { resetDb } from "../helpers/reset-db.js";
import { prisma } from "../../src/lib/prisma.js"
import { app } from "../../src/app.js";
import request from "supertest";
describe("cart", () => {
    let tokenA: string
    let tokenB: string
    let productId: number
    beforeEach(async () => {
        await resetDb();
        tokenA = await madeToken("a@test.com");
        tokenB = await madeToken("b@test.com");
        const category = await prisma.category.create({ data: { name: "Face" } })
        const product = await prisma.product.create({
            data: { name: "Glow Cream", description: "", price: 3200, stock: 10, categoryId: category.id }
        })
        productId = product.id

    })
    it("adds a product to the cart and returns 201", async () => {
        const res = await request(app)
            .post("/cart")
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ productId, quantity: 2 })
                        console.log(res.body)
        expect(res.status).toBe(201)

        expect(res.body.data.quantity).toBe(2)
    })

    it("increases quaantity when the same product is added again", async () => {
        await request(app).post("/cart").set("Authorization", `Bearer ${tokenA}`).send({ productId, quantity: 2 })
        const res = await request(app)
            .post("/cart")
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ productId, quantity: 3 })
        expect(res.body.data.quantity).toBe(5)
        expect(await prisma.cartItem.count()).toBe(1)
    })
    it("returns 404 when the product des not exist", async () => {
        const res = await request(app)
            .post("/cart")
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ productId: 99999, quantity: 1 })
        expect(res.status).toBe(404)
    })
    it("lights only own items with the correct subtotal ", async () => {
        await request(app)
            .post("/cart")
            .set('Authorization', `Bearer ${tokenA}`)
            .send({ productId, quantity: 2 })
        const resA = await request(app).get("/cart").set("Authorization", `Bearer ${tokenA}`)

        const resB = await request(app).get("/cart").set("Authorization", `Bearer ${tokenB}`)
        expect(resA.body.data.subtotal).toBe(6400)
        expect(resB.body.data.items).toHaveLength(0)
    })
    it("returns 404 when deleting another user's cart item", async () => {
        const added = await request(app)
            .post("/cart")
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ productId, quantity: 1 })
        const itemId = added.body.data.id
        const res = await request(app).delete(`/cart/${itemId}`).set("Authorization", `Bearer ${tokenB}`)
        expect(res.status).toBe(404)
        expect(await prisma.cartItem.count()).toBe(1)
    })
    it("deleted own cart item and returns 204", async () => {
        const added = await request(app)
            .post("/cart")
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ productId, quantity: 1 })
        const res = await request(app)
            .delete(`/cart/${added.body.data.id}`)
            .set("Authorization", `Bearer ${tokenA}`)

        expect(res.status).toBe(204)
  
    })
    it("PATCH /cart/:id quantity-ni əvəz edir", async () => {
  const token = await madeToken("a@test.com");
  const category = await prisma.category.create({ data: { name: "Skin" } });
  const product = await prisma.product.create({
    data: { name: "Cream", description: "", price: 3200, stock: 10, categoryId: category.id },
  });
  const added = await request(app)
    .post("/cart")
    .set("Authorization", `Bearer ${token}`)
    .send({ productId: product.id, quantity: 2 });

  const res = await request(app)
    .patch(`/cart/${added.body.data.id}`)
    .set("Authorization", `Bearer ${token}`)
    .send({ quantity: 5 });

  expect(res.status).toBe(200);
  expect(res.body.data.quantity).toBe(5);
});

it("PATCH /cart/:id quantity 0 → 400", async () => {
  const token = await madeToken("a@test.com");
  const res = await request(app)
    .patch("/cart/1")
    .set("Authorization", `Bearer ${token}`)
    .send({ quantity: 0 });

  expect(res.status).toBe(400);
});

it("PATCH /cart/:id başqasının elementi → 404", async () => {
  const tokenA = await madeToken("a@test.com");
  const tokenB = await madeToken("b@test.com");
  const category = await prisma.category.create({ data: { name: "Skin" } });
  const product = await prisma.product.create({
    data: { name: "Cream", description: "", price: 3200, stock: 10, categoryId: category.id },
  });
  const added = await request(app)
    .post("/cart")
    .set("Authorization", `Bearer ${tokenA}`)
    .send({ productId: product.id, quantity: 2 });

  const res = await request(app)
    .patch(`/cart/${added.body.data.id}`)
    .set("Authorization", `Bearer ${tokenB}`)
    .send({ quantity: 5 });

  expect(res.status).toBe(404);
});
describe("GET /product/:id",()=>{
  it("mehsulu qaytarir 200",async ()=>{
 const category=await prisma.category.create({data:{name:"Lips"}})
 const product=await prisma.product.create({
  data:{
    name:"Lipstick",
    description:"test",
    price:3200,
    stock:5,
    categoryId:category.id
  }

 })
   const res=await request(app).get(`/products/${productId}`)
expect(res.status).toBe(200)
expect(res.body.data.name).toBe("Glow Cream")
  })

  it("olmayan məhsul 404 verir", async () => {
    const res = await request(app).get("/products/99999");
    expect(res.status).toBe(404);
  });

  it("id rəqəm deyilsə 400 verir", async () => {
    const res = await request(app).get("/products/abc");
    expect(res.status).toBe(400);
  });
  })
 
})
