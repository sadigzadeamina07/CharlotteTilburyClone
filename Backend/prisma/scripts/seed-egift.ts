import { prisma } from "../../src/lib/prisma.js"

// Frontend EGiftCard.jsx bu adla axtarır (search: "eGift Card") və qiyməti sentlə müqayisə edir (25 -> 2500)
const VALUES = [10, 25, 50, 75, 100]

async function main() {
  const category = await prisma.category.upsert({
    where: { name: "Gifts" },
    update: {},
    create: { name: "Gifts" },
  })

  for (const v of VALUES) {
    const name = `eGift Card £${v}`
    const existing = await prisma.product.findFirst({ where: { name } })
    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: { price: v * 100, isActive: true },
      })
      console.log(`yeniləndi: ${name}`)
      continue
    }
    await prisma.product.create({
      data: {
        name,
        description: "Digital gift card",
        price: v * 100,
        stock: 9999,
        categoryId: category.id,
      },
    })
    console.log(`yaradıldı: ${name}`)
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
