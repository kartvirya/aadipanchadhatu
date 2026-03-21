#!/bin/sh
set -e

echo "🚀 Starting E-commerce Application..."

# Run database migrations using the bundled prisma CLI
echo "📦 Running database migrations..."
node ./node_modules/prisma/build/index.js migrate deploy

# Generate Prisma client (in case it's needed)
echo "🔧 Generating Prisma client..."
node ./node_modules/prisma/build/index.js generate

# Seed the database if it's empty (only in development/staging)
if [ "$NODE_ENV" != "production" ] && [ "$AUTO_SEED" = "true" ]; then
  echo "🌱 Seeding database..."
  npm run db:seed 2>/dev/null || echo "⚠️ Seeding skipped (database might already be seeded)"
fi

echo "✅ Database setup complete!"
echo "🎯 Starting Next.js application..."

# Start the Next.js application
exec node server.js