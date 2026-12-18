import { rateLimit } from "express-rate-limit";

type Opts = { windowMs: number; max: number; skip?: () => boolean };

export function createLimiter({ windowMs, max, skip }: Opts) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip,
    handler: (_req, res) => {
      res.status(429).json({
        error: { code: "RATE_LIMITED", message: "Too many requests, try again later" },
      });
    },
  });
}

// 15 dəqiqədə 10 cəhd. Hər çağırışda ayrıca sayğac. Testlərdə söndürülür.
export const authLimiter = () =>
  createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    skip: () => process.env.NODE_ENV === "test" || process.env.VITEST === "true",
  });

export const loginLimiter = authLimiter();