import type { Request, Response } from "express";
import { idParamSchema } from "../schemas/common.schema.js";
import { updateProductSchema } from "../schemas/product-manage.js";
import * as service from "../services/product-manage.js";
import { AppError } from "../errors/app-error.js";

export async function getOne(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json({ data: await service.getProduct(id) });
}

export async function update(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const body = updateProductSchema.parse(req.body);
  res.json({ data: await service.updateProduct(id, body) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await service.deleteProduct(id);
  res.status(204).send();
}

export async function uploadImage(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  if (!req.file) throw new AppError(400, "FILE_REQUIRED", "Image file is required (field: image)");
  res.json({ data: await service.setProductImage(id, req.file.filename) });
}
