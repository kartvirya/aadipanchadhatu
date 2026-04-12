#!/bin/sh
set -e

echo "🚀 Starting E-commerce Application..."

# Run database migrations (requires DATABASE_URL to be set in environment)
if [ -z "$DATABASE_URL" ]; then
  echo "⚠️  DATABASE_URL is not set — skipping migrations. Set this variable in Railway."
else
  echo "📦 Running database migrations..."
  if [ -f "/app/prisma/schema.prisma" ]; then
    prisma migrate deploy --schema=/app/prisma/schema.prisma
  else
    prisma migrate deploy
  fi

  # Production admin (Railway): runs after migrate. Needs ADMIN_PASSWORD + AUTO_SEED_ADMIN true/1/yes.
  case "$AUTO_SEED_ADMIN" in
    true|True|TRUE|1|yes|Yes|YES) admin_seed=1 ;;
    *) admin_seed=0 ;;
  esac
  if [ "$admin_seed" = "1" ] && [ -n "$ADMIN_PASSWORD" ]; then
    echo "👤 AUTO_SEED_ADMIN: ensuring admin user..."
    NODE_PATH=/opt/admin-deps/node_modules${NODE_PATH:+:$NODE_PATH} node /app/create-admin.js || echo "⚠️  Admin bootstrap failed — see stderr above"
  elif [ "$admin_seed" = "1" ] && [ -z "$ADMIN_PASSWORD" ]; then
    echo "⚠️  AUTO_SEED_ADMIN is set but ADMIN_PASSWORD is empty — skipping admin bootstrap"
  fi
fi

echo "✅ Startup complete!"
echo "🎯 Starting Next.js application..."

# Standalone Docker image ships server.js at cwd; Nixpacks / local prod uses next start
if [ -f "./server.js" ]; then
  exec node ./server.js
elif [ -f "/app/server.js" ]; then
  exec node /app/server.js
else
  exec npx next start
fi