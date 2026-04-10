-- OAuth-only users (e.g. Google) have no local password.
ALTER TABLE "users" ALTER COLUMN "password_hash" DROP NOT NULL;
