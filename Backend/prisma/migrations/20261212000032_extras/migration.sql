-- This is an empty migration.
ALTER TABLE "User" ADD CONSTRAINT "User_coinBalance_nonneg" CHECK ("coinBalance" >= 0);