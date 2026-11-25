import { describe,it,expect,beforeEach } from "vitest";
import { madeToken } from "../helpers/auth.js";
import { resetDb } from "../helpers/reset-db.js";
import {prisma} from "../../src/lib/prisma.js"
import { app } from "../../src/app.js";
import request from "supertest"
describe("wishlist",()=>{
    let tokenA:string
    let tokenB:string
    let productId:number
    beforeEach(async ()=>{
        await resetDb()
        tokenA=await madeToken("a@test.com")
        tokenB=await madeToken("b@test.com")
        const category=await prisma.category.create({data:{name:"Face"}})
        const product=await prisma.product.create({
            data:{
         name:"Glow Cream",
            description:"",price:3200,stock:10, categoryId:category.id
      
            }})
            productId=product.id
     })

         it("adds a product to the wislist and returns 201 ",async () => {
        const res=await request(app)
        .post("/wishlist")
        .set("Authorization"    ,`Bearer ${tokenA}`)
        .send({productId})
        expect(res.status).toBe(201)
        expect(res.body.data.productId)

    })
    it("returns 409 when the prodct is already in the wishlist",async ()=>{
        await request(app).post("/wishlist").set("Authorization" ,`Bearer ${tokenA}`).send({productId})
const res=await request(app)
.post("/wishlist")
    .set("Authorization",`Bearer ${tokenA}`)
    .send({productId})
    expect(res.status).toBe(409)
    expect(await prisma.wishlistItem.count()).toBe(1)
    })
    it("returns 404 when the product does not exist",async ()=>{

        const res=await request (app)
        .post("/wishlist")
        .set("Authorization",`Bearer ${tokenA}`)
        .send({productId:99999})
        expect(res.status).toBe(404)
    })
    it("lists only own items",async ()=>{
        await request(app).post("/wishlist").set("Authorization",`Bearer ${tokenA}`).send({productId})
        const resA=await request(app).get("/wishlist").set("Authorization",`Bearer ${tokenA} `)
   
        const resB=await request(app).get("/wishlist").set("Authorization",`Bearer ${tokenB} `)
   expect(resA.status).toBe(404)
   expect(await prisma.wishlistItem.count()).toBe(1)
    })
    it("returns 404 when deleting another user's wishlist item", async ()=>{
        const added=await request(app)
        .post("/wishlist")
        .set("Authorization",`Bearer ${tokenA}`)
        .send({productId})
    const res=await request(app)
    .delete(`/wishlist/${added.body.data.id}`)
    .set("Authorization",`Bearer ${tokenB}`)
    expect(res.status).toBe(404)
expect(await prisma.wishlistItem.count()).toBe(1)
})
it("deletes own wishlist item and returns 204",async ()=>{

    const added=await request(app)
    .post("/wishlist")
    .set("Authorization",`Bearer ${tokenA}`)
    .send({productId})
    const res=await request(app)
    .delete(`/wishlist/${added.body.data.id}   `)
    .set("Authorization",`Bearer ${tokenA}`)
    expect(res.status).toBe(204)
    expect(await prisma.wishlistItem.count()).toBe(0)
})

    }

)
