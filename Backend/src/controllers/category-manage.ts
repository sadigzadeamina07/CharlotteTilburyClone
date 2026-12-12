import type { Request, Response } from "express";
import { idParamSchema } from "../schemas/common.schema.js";
import { updateCategorySchema } from "../schemas/category-manage.js";
import * as service from "../services/category-manage.js";

export async function update(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const { name } = updateCategorySchema.parse(req.body);
  res.json({ data: await service.updateCategory(id, name) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await service.deleteCategory(id);
  res.status(204).send();
}
