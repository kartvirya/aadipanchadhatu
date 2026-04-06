/**
 * Create or update an admin user (production-safe one-off).
 *
 * Usage (local):
 *   ADMIN_EMAIL=you@company.com ADMIN_PASSWORD='StrongPass1' node scripts/create-admin.js
 *
 * On Railway from YOUR LAPTOP:
 *   `railway run` still runs Node locally — DATABASE_URL often points to
 *   postgres.railway.internal, which ONLY works inside Railway.
 *   Use Postgres "public" / TCP proxy URL from Railway → Postgres → Connect, OR
 *   run `node create-admin.js` inside the deployed web container (Shell).
 *
 * Requires DATABASE_URL reachable from where you run this command.
 */
/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

async function main() {
  console.log("[create-admin] starting…");
  const email = normalizeEmail(process.env.ADMIN_EMAIL || "admin@sbvision.com.np");
  const password = process.env.ADMIN_PASSWORD;

  if (!password || password.length < 8) {
    console.error(
      "ADMIN_PASSWORD is missing (min 8 characters).\n\n" +
        "Railway: add ADMIN_PASSWORD on the sbvision-ecommerce service (Variables), then:\n" +
        "  railway run npm run create-admin\n\n" +
        "Or pass in your shell (one-off):\n" +
        "  ADMIN_EMAIL=you@x.com ADMIN_PASSWORD='YourSecure1' railway run npm run create-admin\n"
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
    const msg = e?.message || String(e);
    if (
      msg.includes("Can't reach database") ||
      msg.includes("railway.internal") ||
      msg.includes("P1001")
    ) {
      console.error(`
This script is running on your computer, but DATABASE_URL points at Railway's
private network (e.g. postgres.railway.internal). Your laptop cannot reach that.

Do ONE of the following:

A) Public DB URL (easiest from home)
   • Railway → your Postgres service → Connect (or Variables)
   • Copy the public / external / TCP proxy connection string (host is NOT *.internal)
   • Run (no "railway run" needed):
     DATABASE_URL='postgresql://...' ADMIN_PASSWORD='YourPass' ADMIN_EMAIL='you@x.com' node scripts/create-admin.js

B) Run inside the app container
   • Railway → sbvision-ecommerce service → open Shell (or equivalent) on a running deploy
   • ADMIN_PASSWORD and DATABASE_URL are already set there:
     node create-admin.js

Original error:
`);
    }
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
