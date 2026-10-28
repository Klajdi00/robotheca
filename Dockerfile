# syntax=docker/dockerfile:1
# Robotheca's website and worker (public beta step 9): one image, run as
# three services in deploy/compose.yaml (the migrations, the website, the
# worker). Built on the server from a copy of the repository, so no
# credentials live there, for the server's own processor (x64 or Arm64).
# Secrets come at run time from the server's .env, never into the image.

FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# The dependencies first: a change to the code reuses this layer.
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci
COPY . .
# Written into the pages when they are built.
ARG NEXT_PUBLIC_SITE_URL=https://robotheca.org
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
# ffmpeg, from Debian's own packages: the worker turns animated GIF photos
# into looping videos (the photo.video job, capacity fix 4, 2026-10-28).
RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg \
  && rm -rf /var/lib/apt/lists/*
# The worker runs TypeScript with tsx and the migrations run with the Prisma
# command line: the whole build goes in, development tools included.
COPY --from=build --chown=node:node /app ./
# The image optimizer's resized photos live in a volume (deploy/compose.yaml)
# so a deploy keeps them; a new volume takes this folder's owner.
RUN mkdir -p /app/.next/cache/images \
  && chown node:node /app/.next/cache /app/.next/cache/images
USER node
EXPOSE 3000
CMD ["npx", "next", "start", "-p", "3000"]
