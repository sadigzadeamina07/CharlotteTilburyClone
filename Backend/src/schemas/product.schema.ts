
import z from "zod";
export const createProductSchema=z.object({
    name:z.string().min(1),
    description:z.string().optional(),
    price:z.number().int().nonnegative(),
    stock:z.number().int().nonnegative().default(0),
 
    categoryId:z.number().int().positive(),
})
export const listProductQuerySchema = z
    .object({

        search: z.string().trim().min(1, { error: "search bos ola bilmez" }).max(100).optional(),
        categoryId: z.coerce.number({ error: "categoryId reqem olmaidir" }).int().positive().optional(),
        minPrice: z.coerce.number({ error: "minPrice reqem olmalidir" }).int().nonnegative().optional(),
        maxPrice: z.coerce.number({ error: "MaxPrice reqem olmalidir" }).int().nonnegative().optional(),
        sort: z.enum(["createdAt", "price", "name"], { error: "sort yalniz createdAt ,price ve ya name ola biler " }).default("createdAt"),
        order: z.enum(["asc", "desc"], { error: "order yalniz asc ve ya  desc ola biler" }).default("desc"),
        page: z.coerce.number({ error: "page reqem olmalidi" }).int().min(1, { error: "page en azi 1 olmallidir" }).default(1),
        limit: z.coerce
            .number({ error: "limit reqem olmalidir" })
            .int()
            .min(1, { error: "limit en azi 1 olmalidir" })
            .max(50, { error: "limit en cox 50 ola biler" })
            .default(20)
    })
    .refine((d)=>d.minPrice===undefined || d.maxPrice ===undefined || d.minPrice <=d.maxPrice,{
        error:"minPrice maxPricedan boyuk olaa bilmez",
        path:["minPrice"]
    }) 
export const updateProductSchema=createProductSchema
.partial()
.refine((data)=>Object.keys(data).length>0,{
    error:"En azi bir sahe gondermelidi",
})
export type UpdateProductInput=z.infer<typeof updateProductSchema>
export type CreateProductInput=z.infer<typeof createProductSchema>
export type ListProductQuery=z.infer<typeof listProductQuerySchema>