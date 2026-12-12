import type { Request, Response } from "express";
import { transactionsQuerySchema } from "../schemas/loyalty.js";
import * as service from "../services/loyalty.js";

export async function summary(req: Request, res: Response) {
  res.json({ data: await service.getSummary(req.user!.userId) });
}

export async function transactions(req: Request, res: Response) {
  const { page, limit } = transactionsQuerySchema.parse(req.query);
  res.json(await service.listTransactions(req.user!.userId, page, limit));
}
