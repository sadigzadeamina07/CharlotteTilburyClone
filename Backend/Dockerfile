FROM node:22-slim

RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# prisma generate bazaya qoşulmur, amma config DATABASE_URL tələb edə bilər
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate \
 && npm run build

ENV NODE_ENV=production
EXPOSE 4000

# əvvəl migration-lar, sonra server
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
