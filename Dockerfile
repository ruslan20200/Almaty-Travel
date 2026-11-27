FROM node:26-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
COPY frontend/package.json frontend/
COPY backend/package.json backend/
RUN npm ci
COPY frontend frontend
RUN npm run build

FROM node:26-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080
COPY package*.json ./
COPY frontend/package.json frontend/
COPY backend/package.json backend/
RUN npm ci --omit=dev --workspace=@almaty/backend --include-workspace-root
COPY backend backend
COPY scripts/start.js scripts/start.js
COPY --from=build /app/frontend/dist frontend/dist
USER node
EXPOSE 8080
CMD ["node","scripts/start.js"]
