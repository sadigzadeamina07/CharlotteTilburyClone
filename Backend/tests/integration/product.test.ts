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
        password: "Strong#Pass123"
    })
    await prisma.user.update({ where: { email }, data: { role } })
    const login = await request(app)
        .post("/auth/login")
        .send({ email, password: "Strong#Pass123" })
    return login.body.data.token as string
}
describe("products", () => {
    let adminToken: string;
    let userToken: string;
    let categoryId: number;
    beforeEach(async () => {
        await resetDb(),
            adminToken = await makeToken("admin@test.com", "ADMIN")
        userToken = await makeToken("user@test.com", "USER")
        const category = await prisma.category.create({ data: { name: "Face" } })
        categoryId = category.id
    })
    it("admin creates a product and gets 201", async () => {
        const res = await request(app)
            .post("/products")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ name: "Glow Cream", price: 3200, stock: 10, categoryId })
        expect(res.status).toBe(201)
        expect(res.body.data.name).toBe("Glow Cream")

    })
    it("returns 403 when a USER creates a product",async ()=>{
        const res =await request(app)
        .post("/products")
        .set("Authorization",`Bearer ${userToken}`)
        .send({name:"Glow Cream",price:3200,stock:10,categoryId})
        expect(res.status).toBe(403)
    })
    it("return 404 when the category does not exist ",async ()=>{
        const res=await request(app)
        .post("/products")
        .set("Authorization",`Bearer ${adminToken}`)
        .send({name:"Glow Cream",price:3200,stock:10 ,categoryId:99999})
        expect(res.status).toBe(404)

    })
    it("lists products sorted by price with pagination",async ()=>{
        await prisma.product.createMany({
          data:[
                    { name: "A", description: "", price: 3000, stock: 1, categoryId },
        { name: "B", description: "", price: 1000, stock: 1, categoryId },
        { name: "C", description: "", price: 2000, stock: 1, categoryId },

          ]  
        })
        const res=await request(app).get("/products?sort=price&order=asc&limit=2&page=1")
        expect(res.status).toBe(200)
        expect(res.body.total).toBe(3)
        expect(res.body.data).toHaveLength(2)
        expect(res.body.data[0].price).toBe(1000)
    })
    it("returns400 when minPrice is greater than maxPrice",async ()=>{
        const res=await request(app).get("/products?minPrice=5000&maxPrice=1000")
        expect(res.status).toBe(400)
    })
    it("deaktiv məhsul siyahıda görünmür", async () => {
  const category = await prisma.category.create({ data: { name: "Eyes" } });
  await prisma.product.create({
    data: { name: "Active", description: "x", price: 1000, stock: 1, categoryId: category.id },
  });
  await prisma.product.create({
    data: { name: "Hidden", description: "x", price: 1000, stock: 1, categoryId: category.id, isActive: false },
  });

  const res = await request(app).get("/products");

  expect(res.body.total).toBe(1);
  expect(res.body.data[0].name).toBe("Active");
});

it("deaktiv məhsul 404 verir", async () => {
  const category = await prisma.category.create({ data: { name: "Face" } });
  const product = await prisma.product.create({
    data: { name: "Hidden", description: "x", price: 1000, stock: 1, categoryId: category.id, isActive: false },
  });

  const res = await request(app).get(`/products/${product.id}`);

  expect(res.status).toBe(404);
});
})