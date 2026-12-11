-- Bu 4 sətri yaranan migration.sql faylının SONUNA yapışdır
ALTER TABLE "Order" ADD CONSTRAINT "order_amounts_checker" CHECK ("subtotalCents" >= 0 AND "shippingCents" >= 0 AND "discountCents" >= 0 AND "totalCents" >= 0);
ALTER TABLE "OrderItem" ADD CONSTRAINT "order_item_checker" CHECK ("quantity" > 0 AND "unitPriceCents" >= 0);
ALTER TABLE "Coupon" ADD CONSTRAINT "coupon_checker" CHECK ("value" > 0 AND "minSubtotalCents" >= 0 AND "usedCount" >= 0);
ALTER TABLE "Coupon" ADD CONSTRAINT "coupon_percent_checker" CHECK ("type" <> 'PERCENT' OR "value" <= 100);
