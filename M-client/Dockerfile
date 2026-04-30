# Build stage
FROM node:20-slim AS deps
# Install build tools for potential native modules
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
# Use --legacy-peer-deps to ignore version conflicts with React 19 / Next 16
# Explicitly install fullcalendar core to satisfy peer dependency resolution in clean Docker builds.
RUN npm install --legacy-peer-deps \
    && npm install @fullcalendar/core@6.1.20 --legacy-peer-deps --no-save

# Builder stage
FROM node:20-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_API_BASE_URL
ARG API_ORIGIN
ARG NEXT_PUBLIC_STREAM_API_KEY
ARG NEXT_PUBLIC_STREAM_CHAT_API_KEY
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL
ENV API_ORIGIN=$API_ORIGIN
ENV NEXT_PUBLIC_STREAM_API_KEY=$NEXT_PUBLIC_STREAM_API_KEY
ENV NEXT_PUBLIC_STREAM_CHAT_API_KEY=$NEXT_PUBLIC_STREAM_CHAT_API_KEY
RUN npm run build

# Runner stage
FROM node:20-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=builder /app/package*.json ./
# Use npm install for production deps as well
RUN npm install --omit=dev --legacy-peer-deps \
    && npm install @fullcalendar/core@6.1.20 @next/bundle-analyzer@16.2.2 --omit=dev --legacy-peer-deps --no-save
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.mjs ./next.config.mjs
EXPOSE 3000
CMD ["npm", "run", "start"]
