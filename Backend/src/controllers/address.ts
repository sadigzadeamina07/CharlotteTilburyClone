import type { Request, Response } from "express";
import { idParamSchema } from "../schemas/common.schema.js";
import { createAddressSchema, updateAddressSchema } from "../schemas/address.js";
import * as service from "../services/address.js";

export async function list(req: Request, res: Response) {
  res.json({ data: await service.listAddresses(req.user!.userId) });
}

export async function create(req: Request, res: Response) {
  const body = createAddressSchema.parse(req.body);
  res.status(201).json({ data: await service.createAddress(req.user!.userId, body) });
}

export async function update(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const body = updateAddressSchema.parse(req.body);
  res.json({ data: await service.updateAddress(req.user!.userId, id, body) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await service.deleteAddress(req.user!.userId, id);
  res.status(204).send();
}
