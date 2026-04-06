#!/bin/sh
set -e

echo "🚀 Starting E-commerce Application..."

# Run database migrations (requires DATABASE_URL to be set in environment)
if [ -z "$DATABASE_URL" ]; then
  echo "⚠️  DATABASE_URL is not set — skipping migrations. Set this variable in Railway."
else
  echo "📦 Running database migrations..."
  prisma migrate deploy --schema=/app/prisma/schema.prisma || echo "⚠️  Migration failed — continuing startup anyway"

  # Production admin (Railway): not at image build time — DATABASE_URL exists here.
  # Set AUTO_SEED_ADMIN=true and ADMIN_PASSWORD on the service for first deploy, then remove or set false.
  if [ "$AUTO_SEED_ADMIN" = "true" ] && [ -n "$ADMIN_PASSWORD" ]; then
    echo "👤 AUTO_SEED_ADMIN: ensuring admin user..."
    node /app/create-admin.js || echo "⚠️  Admin bootstrap failed — check logs / ADMIN_EMAIL / ADMIN_PASSWORD"
  fi
fi

echo "✅ Startup complete!"
echo "🎯 Starting Next.js application..."

# Start the Next.js application
exec node server.js