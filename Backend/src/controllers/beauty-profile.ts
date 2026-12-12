import type { Request, Response } from "express";
import { beautyProfileSchema } from "../schemas/beauty-profile.js";
import * as service from "../services/beauty-profile.js";

export async function get(req: Request, res: Response) {
  res.json({ data: await service.getProfile(req.user!.userId) });
}

export async function put(req: Request, res: Response) {
  const body = beautyProfileSchema.parse(req.body);
  res.json({ data: await service.upsertProfile(req.user!.userId, body) });
}

export async function remove(req: Request, res: Response) {
  await service.deleteProfile(req.user!.userId);
  res.status(204).send();
}
