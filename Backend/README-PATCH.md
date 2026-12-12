# Tətbiq qaydası (sırayla, ayrı git branch-da)

`git checkout -b feature/extras`

## 1. Paketlər
```
npm i express-rate-limit multer@2
npm i -D @types/multer
```

## 2. Fayllar
Bu arxivdəki `src/` və `tests/` qovluqlarını `Backend/`-ə kopyala.
`tests/helpers/reset-db.ts` köhnəni **əvəz edir** (yeni cədvəllər əlavə olunub).

## 3. Prisma
`prisma/schema-additions.prisma`-dakı modelləri `schema.prisma`-ya əlavə et, aşağıdakı sətirləri mövcud modellərə yaz.
Sonra:
```
npx prisma migrate dev --create-only --name extras
```
Yaranan `.sql`-in **sonuna** yaz:
```
ALTER TABLE "User" ADD CONSTRAINT "User_coinBalance_nonneg" CHECK ("coinBalance" >= 0);
```
```
npx prisma migrate dev
npx prisma generate
```
Test bazasına: `npx prisma migrate deploy` (sənin PowerShell əmrinlə, `Final_Div_test`).

## 4. Hazır fayllar (köhnəni TAM əvəz et)
- `src/app.ts`
- `src/services/order.service.ts` (köhnə order servis faylının adı ilə əvəz et)

## 5. `schemas/order.schema.ts` (kiçik dəyişiklik)
```ts
import { useCoinsSchema } from "./loyalty.js";
// createOrderSchema obyektində:
shippingAddress: <mövcud address schema>.optional(),   // .optional() əlavə et
addressId: z.number().int().positive().optional(),
useCoins: useCoinsSchema.optional(),
// obyektin bağlanan ")" sətrindən sonra:
.refine((o) => o.shippingAddress || o.addressId, { error: "shippingAddress or addressId is required" })
```
Controller-lər dəyişmir.

## 6. Yoxla
```
npx prisma validate
npx tsc --noEmit
npm test
```
Gözlənilən: **50 + 40 = 90 test**. Test sayı fərqlidirsə, hər fayl ayrıca: `npx vitest run tests/integration/address.test.ts`.

## Bilməli
- `tests/helpers/seed.ts` Product-un məcburi sahələrini yaradır; sahə fərqlidirsə yalnız orada düzəlt.
- Coin → endirim cədvəli və səviyyə hədləri `src/services/loyalty.ts`-in yuxarısındadır (150 coin = 5$, 300 coin = 10$ — mən seçdim, dəyişə bilərsən).
- Render free planda disk müvəqqətidir: yüklənən şəkillər redeploy-da silinir. Demo üçün OK, README-də qeyd et. Docker Compose-da `./uploads:/app/uploads` volume əlavə et.
- Səviyyə sifarişin `createdAt`-ına görə son 365 gündə `PAID` `totalCents` cəmidir.
