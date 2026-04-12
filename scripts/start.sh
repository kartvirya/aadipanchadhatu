#!/bin/sh
set -e

# Railway volume is mounted as root:root 755; the app user cannot write there until
# we chown. Without this, uploads fall back to /app/public (lost on every deploy).
if [ "$(id -u)" = "0" ]; then
  mkdir -p /uploads
  chown -R nextjs:nodejs /uploads 2>/dev/null || true
  chmod 775 /uploads 2>/dev/null || true
fi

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
if [ "$(id -u)" = "0" ] && command -v su-exec >/dev/null 2>&1; then
  if [ -f "./server.js" ]; then
    exec su-exec nextjs node ./server.js
  elif [ -f "/app/server.js" ]; then
    exec su-exec nextjs node /app/server.js
  else
    exec su-exec nextjs npx next start
  fi
elif [ "$(id -u)" = "0" ]; then
  echo "⚠️  su-exec missing; starting Node as root (install su-exec in the image)"
  if [ -f "./server.js" ]; then
    exec node ./server.js
  elif [ -f "/app/server.js" ]; then
    exec node /app/server.js
  else
    exec npx next start
  fi
else
  if [ -f "./server.js" ]; then
    exec node ./server.js
  elif [ -f "/app/server.js" ]; then
    exec node /app/server.js
  else
    exec npx next start
  fi
fi