FROM node:20

WORKDIR /app

# package.json ve prisma schema dosyası birlikte kopyalanmalı
COPY package*.json ./ 
COPY prisma ./prisma

RUN npm install

# Uygulama dosyalarını kopyala
COPY . .


RUN npx prisma generate

EXPOSE 4000

CMD ["npm", "run", "start"]
