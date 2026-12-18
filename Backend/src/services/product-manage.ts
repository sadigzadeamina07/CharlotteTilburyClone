import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/app-error.js";
import { removeUploadedFile } from "../lib/upload.js";
import type { UpdateProductInput } from "../schemas/product-manage.js";

export async function getProduct(id: number) {
const product = await prisma.product.findFirst({ where: { id, isActive: true }, include: { category: true } });
  if (!product) throw new AppError(404, "NOT_FOUND", "Product not found");
  return product;
}

export async function updateProduct(id: number, data: UpdateProductInput) {
  const exists = await prisma.product.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw new AppError(404, "NOT_FOUND", "Product not found");

  if (data.categoryId !== undefined) {
    const cat = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!cat) throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found");
  }
  return prisma.product.update({ where: { id }, data });
}

export async function deleteProduct(id: number) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new AppError(404, "NOT_FOUND", "Product not found");

  const used = await prisma.orderItem.count({ where: { productId: id } });
  if (used > 0) {
    throw new AppError(409, "PRODUCT_IN_USE", "Product is in orders; set isActive=false instead");
  }
  await prisma.product.delete({ where: { id } });
  removeUploadedFile(product.imageUrl);
}

export async function setProductImage(id: number, filename: string) {
  const newUrl = `/uploads/${filename}`;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    removeUploadedFile(newUrl); // yeni yüklənən faylı sil
    throw new AppError(404, "NOT_FOUND", "Product not found");
  }
  const updated = await prisma.product.update({ where: { id }, data: { imageUrl: newUrl } });
  removeUploadedFile(product.imageUrl); // köhnə şəkli sil
  return updated;
}
