import { z } from "zod";

export const CONCERNS = ["ACNE", "DRYNESS", "REDNESS", "DULLNESS", "AGING", "PORES"] as const;

export const beautyProfileSchema = z.object({
  skinType: z.enum(["DRY", "OILY", "COMBINATION", "NORMAL", "SENSITIVE"]),
  undertone: z.enum(["COOL", "WARM", "NEUTRAL"]),
  shade: z.enum(["FAIR", "LIGHT", "MEDIUM", "TAN", "DEEP"]),
  concerns: z
    .array(z.enum(CONCERNS))
    .max(CONCERNS.length)
    .refine((a) => new Set(a).size === a.length, { error: "Concerns must be unique" })
    .default([]),
});

export type BeautyProfileInput = z.infer<typeof beautyProfileSchema>;
