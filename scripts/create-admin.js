/**
 * Create or update an admin user (production-safe one-off).
 *
 * Usage (local):
 *   ADMIN_EMAIL=you@company.com ADMIN_PASSWORD='StrongPass1' node scripts/create-admin.js
 *
 * On Railway (one-off):
 *   railway run --service <your-service> node scripts/create-admin.js
 *   (set ADMIN_EMAIL / ADMIN_PASSWORD in Railway variables first, or pass inline)
 *
 * Requires DATABASE_URL (same as the app).
 */
/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

async function main() {
  const email = normalizeEmail(process.env.ADMIN_EMAIL || "admin@sbvision.com.np");
  const password = process.env.ADMIN_PASSWORD;

  if (!password || password.length < 8) {
    console.error(
      "Set ADMIN_PASSWORD (min 8 characters). Example:\n  ADMIN_EMAIL=admin@yourdomain.com ADMIN_PASSWORD='YourSecure1' node scripts/create-admin.js"
    );
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    create: {
      email,
      fullName: process.env.ADMIN_FULL_NAME || "Administrator",
      passwordHash,
      role: "admin",
      emailVerified: true,
      isActive: true,
    },
    update: {
      passwordHash,
      role: "admin",
      emailVerified: true,
      isActive: true,
    },
  });

  console.log("Admin user ready:", user.email, "role:", user.role);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
