import { describe, it, expect, beforeEach } from "vitest"
import request from "supertest"
import { app } from "../../src/app.js"
import { prisma } from "../../src/lib/prisma.js"
import { resetDb } from "../helpers/reset-db.js"

const makeToken = async (email: string, role: "USER" | "ADMIN") => {
  await request(app).post("/auth/register").send({
    email,
    firstName: "Test",
    lastName: "User",
    password: "Strong#Pass123",
  })
  await prisma.user.update({ where: { email }, data: { role } })
  const login = await request(app)
    .post("/auth/login")
    .send({ email, password: "Strong#Pass123" })
  return login.body.data.token as string
}

const address = {
  fullName: "Test User",
  line1: "Main St 1",
  city: "Baku",
  postalCode: "1000",
  country: "AZ",
}

describe("orders", () => {
  let token: string
  let productId: number

  const bearer = () => ({ Authorization: `Bearer ${token}` })
  const addToCart = (quantity: number) =>
    request(app).post("/cart").set(bearer()).send({ productId, quantity })
  const placeOrder = () =>
    request(app).post("/orders").set(bearer()).send({ shippingAddress: address })

  beforeEach(async () => {
    await resetDb()
    token = await makeToken("buyer@test.com", "USER")
    const category = await prisma.category.create({ data: { name: "Face" } })
    const product = await prisma.product.create({
      data: { name: "Glow Cream", description: "x", price: 3200, stock: 5, categoryId: category.id },
    })
    productId = product.id
  })

  it("creates an order, reduces stock and clears the cart", async () => {
    await addToCart(2)
    const res = await placeOrder()

    expect(res.status).toBe(201)
    expect(res.body.data.subtotalCents).toBe(6400)
    expect(res.body.data.shippingCents).toBe(0)
    expect(res.body.data.totalCents).toBe(6400)

    const product = await prisma.product.findUniqueOrThrow({ where: { id: productId } })
    expect(product.stock).toBe(3)
    expect(await prisma.cartItem.count()).toBe(0)
  })

  it("charges 599 shipping when subtotal is below 5000", async () => {
    await addToCart(1)
    const res = await placeOrder()

    expect(res.status).toBe(201)
    expect(res.body.data.shippingCents).toBe(599)
    expect(res.body.data.totalCents).toBe(3799)
  })

  it("returns 400 for an empty cart", async () => {
    const res = await placeOrder()
    expect(res.status).toBe(400)
  })

  it("returns 409 and rolls back when stock is not enough", async () => {
    await addToCart(3)
    await prisma.product.update({ where: { id: productId }, data: { stock: 1 } })

    const res = await placeOrder()

    expect(res.status).toBe(409)
    expect(await prisma.order.count()).toBe(0)
    const product = await prisma.product.findUniqueOrThrow({ where: { id: productId } })
    expect(product.stock).toBe(1)
  })

  it("keeps the old price after the product price changes (snapshot)", async () => {
    await addToCart(1)
    const created = await placeOrder()
    await prisma.product.update({ where: { id: productId }, data: { price: 9900 } })

    const res = await request(app).get(`/orders/${created.body.data.id}`).set(bearer())

    expect(res.status).toBe(200)
    expect(res.body.data.items[0].unitPriceCents).toBe(3200)
  })

  it("returns 404 for another user's order", async () => {
    await addToCart(1)
    const created = await placeOrder()
    const otherToken = await makeToken("other@test.com", "USER")

    const res = await request(app)
      .get(`/orders/${created.body.data.id}`)
      .set("Authorization", `Bearer ${otherToken}`)

    expect(res.status).toBe(404)
  })

  it("pays a PENDING order and rejects a second payment", async () => {
    await addToCart(1)
    const created = await placeOrder()
    const id = created.body.data.id

    const first = await request(app).post(`/orders/${id}/pay`).set(bearer())
    const second = await request(app).post(`/orders/${id}/pay`).set(bearer())

    expect(first.status).toBe(200)
    expect(first.body.data.status).toBe("PAID")
    expect(second.status).toBe(409)
  })

  it("cancels a PENDING order and restores stock", async () => {
    await addToCart(2)
    const created = await placeOrder()
    const id = created.body.data.id

    const res = await request(app).post(`/orders/${id}/cancel`).set(bearer())
    const again = await request(app).post(`/orders/${id}/cancel`).set(bearer())

    expect(res.status).toBe(200)
    expect(res.body.data.status).toBe("CANCELLED")
    expect(again.status).toBe(409)
    const product = await prisma.product.findUniqueOrThrow({ where: { id: productId } })
    expect(product.stock).toBe(5)
  })
})