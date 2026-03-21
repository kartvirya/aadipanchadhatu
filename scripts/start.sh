#!/bin/sh
set -e

echo "🚀 Starting E-commerce Application..."

# Run database migrations using the locally installed prisma (not npx which downloads latest)
echo "📦 Running database migrations..."
./node_modules/.bin/prisma migrate deploy

# Generate Prisma client (in case it's needed)
echo "🔧 Generating Prisma client..."
./node_modules/.bin/prisma generate

# Seed the database if it's empty (only in development/staging)
if [ "$NODE_ENV" != "production" ] && [ "$AUTO_SEED" = "true" ]; then
  echo "🌱 Seeding database..."
  npm run db:seed 2>/dev/null || echo "⚠️ Seeding skipped (database might already be seeded)"
fi

echo "✅ Database setup complete!"
echo "🎯 Starting Next.js application..."

# Start the Next.js application
exec node server.js