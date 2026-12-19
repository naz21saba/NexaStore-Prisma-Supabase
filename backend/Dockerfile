FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY nest-cli.json tsconfig.json prisma.config.ts ./
COPY prisma ./prisma
COPY src ./src

# Prisma 7 reads DIRECT_URL while loading prisma.config.ts.
# A real DB connection is not needed for prisma generate.
ENV DIRECT_URL=postgresql://dummy:dummy@localhost:5432/dummy

RUN npm run build


FROM node:22-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist

EXPOSE 10000

CMD ["node", "dist/main.js"]
