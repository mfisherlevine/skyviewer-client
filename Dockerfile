# syntax=docker/dockerfile:1.19
# Rebuild the source code only when needed 
FROM node:26.12.1-alpine AS base
# node's images no longer ship yarn, and corepack would download it again each
# time the container starts, as the runtime user has no corepack cache
RUN npm install -g yarn@1.22.22

FROM base AS builder
WORKDIR /app
COPY --exclude=.env . /app
RUN apk add --no-cache libc6-compat git fontconfig
RUN yarn install --frozen-lockfile

FROM builder AS yarn-builder
RUN --mount=type=bind,source=.env,target=/app/.env \
    npx update-browserslist-db@latest && yarn static:build

# FOR GCS bucket .next folder versioning
FROM scratch AS nextjs-copy
COPY --from=yarn-builder /app/.next /

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

RUN apk add --no-cache fontconfig
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# Copy from yarn-builder so the image contains the built .next output and is
# self-contained (the upstream pipeline copies .next in from a GCS bucket
# instead, via the nextjs-copy stage above)
COPY --from=yarn-builder --chown=nextjs:nodejs /app/ ./

USER nextjs

EXPOSE 8080

CMD ["yarn", "start"]
