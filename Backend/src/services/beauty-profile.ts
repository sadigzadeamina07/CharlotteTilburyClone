import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/app-error.js";
import type { BeautyProfileInput } from "../schemas/beauty-profile.js";

export async function getProfile(userId: number) {
  const profile = await prisma.beautyProfile.findUnique({ where: { userId } });
  if (!profile) throw new AppError(404, "PROFILE_NOT_FOUND", "Beauty profile not found");
  return profile;
}

export function upsertProfile(userId: number, input: BeautyProfileInput) {
  return prisma.beautyProfile.upsert({
    where: { userId },
    create: { userId, ...input },
    update: input,
  });
}

export async function deleteProfile(userId: number) {
  const r = await prisma.beautyProfile.deleteMany({ where: { userId } });
  if (r.count === 0) throw new AppError(404, "PROFILE_NOT_FOUND", "Beauty profile not found");
}
