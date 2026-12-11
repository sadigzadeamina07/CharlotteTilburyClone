import type { Request, Response } from "express";
import { createOrderSchema, listOrderQuerySchema } from "../schemas/order.schema.js";
import { idParamSchema } from "../schemas/common.schema.js";
import * as orderService from "../services/order.service.js";

export const create = async (req: Request, res: Response) => {
  const input = createOrderSchema.parse(req.body);
  const order = await orderService.createOrder(req.user!.userId, input);
  res.status(201).json({ data: order });
};

export const list = async (req: Request, res: Response) => {
  const q = listOrderQuerySchema.parse(req.query);
  res.status(200).json(await orderService.listMyOrders(req.user!.userId, q));
};

export const getOne = async (req: Request, res: Response) => {
  const { id } = idParamSchema.parse(req.params);
  const order = await orderService.getMyOrder(req.user!.userId, id);
  res.status(200).json({ data: order });
};

export const cancel = async (req: Request, res: Response) => {
  const { id } = idParamSchema.parse(req.params);
  const order = await orderService.cancelOrder(req.user!.userId, id);
  res.status(200).json({ data: order });
};

export const adminList = async (req: Request, res: Response) => {
  const q = listOrderQuerySchema.parse(req.query);
  res.status(200).json(await orderService.listAllOrders(q));
};

export const adminPay = async (req: Request, res: Response) => {
  const { id } = idParamSchema.parse(req.params);
  const order = await orderService.markOrderPaid(id);
  res.status(200).json({ data: order });
};

export const pay = async (req: Request, res: Response) => {
  const { id } = idParamSchema.parse(req.params);
  const order = await orderService.payMyOrder(req.user!.userId, id);
  res.status(200).json({ data: order });
};
