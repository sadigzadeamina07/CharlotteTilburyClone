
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
})
