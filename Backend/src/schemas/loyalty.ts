import { z } from "zod";

export const transactionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

// Sifariş schema-sında istifadə et: useCoins: useCoinsSchema.optional()
export const useCoinsSchema = z.union([z.literal(0), z.literal(150), z.literal(300)]);
