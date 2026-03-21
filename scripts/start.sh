#!/bin/sh
set -e

echo "🚀 Starting E-commerce Application..."

# Run database migrations (requires DATABASE_URL to be set in environment)
if [ -z "$DATABASE_URL" ]; then
  echo "⚠️  DATABASE_URL is not set — skipping migrations. Set this variable in Railway."
else
  echo "📦 Running database migrations..."
  prisma migrate deploy --schema=/app/prisma/schema.prisma || echo "⚠️  Migration failed — continuing startup anyway"
fi

echo "✅ Startup complete!"
echo "🎯 Starting Next.js application..."

# Start the Next.js application
exec node server.js