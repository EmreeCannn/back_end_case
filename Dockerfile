# Node resmi image
FROM node:20

# Çalışma dizini
WORKDIR /app

# package.json ve lock dosyaları kopyala
COPY package*.json ./

# Bağımlılıkları yükle
RUN npm install

# Uygulama dosyalarını kopyala
COPY . .

# Prisma client generate
RUN npx prisma generate

# API portu
EXPOSE 4000

# Container başladığında çalışacak komut
CMD ["npm", "run", "start"]
