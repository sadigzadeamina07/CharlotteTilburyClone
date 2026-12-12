import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/app-error.js";

// $transaction içindəki tx və ya adi prisma qəbul edir
type Db = Pick<typeof prisma, "coupon">;

function calcDiscount(type: "PERCENT" | "FIXED", value: number, subtotalCents: number) {
  return type === "PERCENT"
    ? Math.floor((subtotalCents * value) / 100)
    : Math.min(value, subtotalCents);
}

// ortaq yoxlama: tapılmadı / aktiv deyil / vaxtı bitib / min məbləğ (sayğacı dəyişmir)
async function findValidCoupon(db: Db, code: string, subtotalCents: number) {
  const coupon = await db.coupon.findUnique({
    where: { code: code.trim().toUpperCase() },
  });
  if (!coupon) throw new AppError(404, "COUPON_NOT_FOUND", "Coupon not found");
  if (!coupon.isActive) throw new AppError(422, "COUPON_INACTIVE", "Coupon is not active");
  if (coupon.expiresAt && coupon.expiresAt < new Date())
    throw new AppError(422, "COUPON_EXPIRED", "Coupon has expired");
  if (subtotalCents < coupon.minSubtotalCents)
    throw new AppError(422, "COUPON_MIN_SUBTOTAL", "Order total is too low for this coupon");
  return coupon;
}

// sifariş zamanı: sayğacı atomik artırır
export async function applyCoupon(db: Db, code: string, subtotalCents: number) {
  const coupon = await findValidCoupon(db, code, subtotalCents);

  // atomik: limit dolubsa count 0 qayıdır
  const used = await db.coupon.updateMany({
    where: {
      id: coupon.id,
      ...(coupon.maxUses !== null ? { usedCount: { lt: coupon.maxUses } } : {}),
    },
    data: { usedCount: { increment: 1 } },
  });
  if (used.count === 0)
    throw new AppError(409, "COUPON_EXHAUSTED", "Coupon usage limit reached");

  return {
    couponId: coupon.id,
    discountCents: calcDiscount(coupon.type, coupon.value, subtotalCents),
  };
}

// səbətdə önizləmə: heç nəyi dəyişmir (usedCount artmır)
export async function previewCoupon(db: Db, code: string, subtotalCents: number) {
  const coupon = await findValidCoupon(db, code, subtotalCents);
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses)
    throw new AppError(409, "COUPON_EXHAUSTED", "Coupon usage limit reached");
  return {
    code: coupon.code,
    discountCents: calcDiscount(coupon.type, coupon.value, subtotalCents),
  };
}
