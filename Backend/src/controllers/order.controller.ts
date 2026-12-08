import type { Request, Response } from "express";
import * as orderService from "../services/order.service.js";
import { createOrderSchema, listOrdersQuerySchema } from "../schemas/order.schema.js";
import { idParamSchema } from "../schemas/common.schema.js";

export const create = async (req: Request, res: Response) => {
  const input = createOrderSchema.parse(req.body);
  const order = await orderService.createOrder(req.user!.userId, input);
  res.status(201).json({ data: order });
};

export const list = async (req: Request, res: Response) => {
  const q = listOrdersQuerySchema.parse(req.query);
  res.json(await orderService.listOrders(req.user!.userId, q));
};

export const getOne = async (req: Request, res: Response) => {
  const { id } = idParamSchema.parse(req.params);
  res.json({ data: await orderService.getOrderById(req.user!.userId, id) });
};

export const pay = async (req: Request, res: Response) => {
  const { id } = idParamSchema.parse(req.params);
  res.json({ data: await orderService.payOrder(req.user!.userId, id) });
};

export const cancel = async (req: Request, res: Response) => {
  const { id } = idParamSchema.parse(req.params);
  res.json({ data: await orderService.cancelOrder(req.user!.userId, id) });
};