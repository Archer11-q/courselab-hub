FROM node:22-alpine AS builder
WORKDIR /app

COPY frontend/package*.json ./frontend/
COPY backend/package*.json ./backend/
RUN npm --prefix frontend install --registry=https://registry.npmmirror.com && \
    npm --prefix backend install --registry=https://registry.npmmirror.com

COPY frontend ./frontend
COPY backend ./backend
RUN npm --prefix frontend run build && npm --prefix backend run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV SERVE_STATIC=true
ENV STATIC_DIR=/app/frontend/dist
ENV DB_PATH=/app/data/courselab.sqlite

COPY --from=builder /app/backend/package*.json ./backend/
COPY --from=builder /app/backend/node_modules ./backend/node_modules
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/frontend/dist ./frontend/dist

EXPOSE 3000
CMD ["node", "backend/dist/index.js"]
