import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/app-error.js";

export async function updateCategory(id: number, name: string) {
  const exists = await prisma.category.findUnique({ where: { id } });
  if (!exists) throw new AppError(404, "NOT_FOUND", "Category not found");

  const dup = await prisma.category.findFirst({ where: { name, NOT: { id } } });
  if (dup) throw new AppError(409, "CATEGORY_EXISTS", "Category name already exists");

  return prisma.category.update({ where: { id }, data: { name } });
}

export async function deleteCategory(id: number) {
  const exists = await prisma.category.findUnique({ where: { id } });
  if (!exists) throw new AppError(404, "NOT_FOUND", "Category not found");

  const products = await prisma.product.count({ where: { categoryId: id } });
  if (products > 0) {
    throw new AppError(409, "CATEGORY_NOT_EMPTY", "Category has products and cannot be deleted");
  }
  await prisma.category.delete({ where: { id } });
}
