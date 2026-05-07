# Use Node.js 20 Alpine for smaller image size
# Cache bust: 2026-03-21
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package*.json ./
COPY pnpm-lock.yaml* ./
# Copy prisma schema so postinstall can run prisma generate
COPY prisma ./prisma
RUN \
  if [ -f pnpm-lock.yaml ]; then \
    corepack enable && corepack prepare pnpm@9.15.9 --activate && pnpm install --frozen-lockfile; \
  else \
    npm ci --only=production && npm cache clean --force; \
  fi

# Rebuild the source code only when needed
FROM base AS builder
RUN apk add --no-cache openssl
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma Client, fix .prisma symlink for pnpm, and copy to standard location
RUN npx prisma generate && \
    node -e "try{const p=require('path');const f=require('fs');const cp=p.dirname(require.resolve('@prisma/client/package.json'));const dst=p.join(cp,'.prisma');if(!f.existsSync(dst))f.symlinkSync('../../.prisma',dst);}catch(e){console.log('symlink:',e.message)}" && \
    node -e "try{const p=require('path'),f=require('fs'),c=require('child_process');const pkg=p.dirname(require.resolve('@prisma/client/package.json'));const src=p.resolve(pkg,'.prisma');const real=f.realpathSync(src);if(!f.existsSync('/app/node_modules/.prisma')){c.execSync('cp -r \"'+real+'\" /app/node_modules/.prisma');console.log('Copied .prisma to standard location');}}catch(e){console.log('copy .prisma note:',e.message);}"

# Build the application using pnpm (consistent with install step)
ARG NEXT_PUBLIC_APP_URL=https://sbvision.com.np
ARG NEXT_PUBLIC_SITE_NAME=SB Vision
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_SITE_NAME=$NEXT_PUBLIC_SITE_NAME
# Provide a dummy DATABASE_URL so Prisma doesn't crash during static page generation at build time
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate && pnpm run build

# Production image, copy all the files and run next
FROM base AS runner
RUN apk add --no-cache openssl su-exec
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy the public folder
COPY --from=builder /app/public ./public

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Install prisma CLI at the exact version used in build so migrations work at runtime
RUN npm install -g prisma@5.22.0

# Startup: same script as ./start.sh (CMD) and scripts/start.sh (Railway / shell)
COPY --from=builder /app/scripts/start.sh ./start.sh
COPY --from=builder /app/scripts/start.sh ./scripts/start.sh
RUN chmod +x ./start.sh ./scripts/start.sh
# One-off admin bootstrap: railway run node create-admin.js (needs ADMIN_PASSWORD, DATABASE_URL)
COPY --from=builder /app/scripts/create-admin.js ./create-admin.js

# bcryptjs for create-admin: `npm install` inside /app corrupts/fights Next standalone node_modules (npm crashes with isDescendantOf).
RUN mkdir -p /opt/admin-deps \
  && printf '%s\n' '{"name":"admin-deps","private":true}' > /opt/admin-deps/package.json \
  && cd /opt/admin-deps && npm install bcryptjs@2.4.3 --omit=dev --no-audit --no-fund \
  && chown -R nextjs:nodejs /opt/admin-deps

# start.sh fixes /uploads ownership for the Railway volume, then drops to nextjs.
USER root

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["./start.sh"]