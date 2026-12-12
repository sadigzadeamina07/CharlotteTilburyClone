import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/app-error.js";
import type { CreateAddressInput, UpdateAddressInput } from "../schemas/address.js";

const MAX_ADDRESSES = 10;

export function listAddresses(userId: number) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { id: "asc" }],
  });
}

export function createAddress(userId: number, input: CreateAddressInput) {
  return prisma.$transaction(async (tx) => {
    const count = await tx.address.count({ where: { userId } });
    if (count >= MAX_ADDRESSES) {
      throw new AppError(422, "ADDRESS_LIMIT", `You can save at most ${MAX_ADDRESSES} addresses`);
    }
    const makeDefault = count === 0 || input.isDefault === true; // ilk ünvan həmişə default
    if (makeDefault) {
      await tx.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    }
    return tx.address.create({ data: { ...input, userId, isDefault: makeDefault } });
  });
}

export function updateAddress(userId: number, id: number, input: UpdateAddressInput) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.address.findFirst({ where: { id, userId } }); // sahiblik
    if (!current) throw new AppError(404, "NOT_FOUND", "Address not found");

    const { isDefault, ...rest } = input;
    if (isDefault === true) {
      await tx.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    }
    return tx.address.update({
      where: { id },
      data: { ...rest, ...(isDefault === true ? { isDefault: true } : {}) },
    });
  });
}

export function deleteAddress(userId: number, id: number) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.address.findFirst({ where: { id, userId } });
    if (!current) throw new AppError(404, "NOT_FOUND", "Address not found");

    await tx.address.delete({ where: { id } });
    if (current.isDefault) {
      const next = await tx.address.findFirst({ where: { userId }, orderBy: { id: "desc" } });
      if (next) await tx.address.update({ where: { id: next.id }, data: { isDefault: true } });
    }
  });
}

// Sifarişdə snapshot: addressId -> JSON. Sahiblik yoxlanır.
export async function resolveShippingAddress(userId: number, addressId: number) {
  const a = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!a) throw new AppError(404, "ADDRESS_NOT_FOUND", "Address not found");
  return {
    fullName: a.fullName,
    line1: a.line1,
    line2: a.line2 ?? undefined,
    city: a.city,
    postalCode: a.postalCode,
    country: a.country,
    phone: a.phone ?? undefined,
  };
}
