FROM node:22-alpine

# Установим bash, чтобы выполнять необходимые скрипты
RUN apk add --no-cache bash

# Устанавливаем рабочую директорию
WORKDIR /frontend

# Открываем порт 3000
EXPOSE 3000

# Копируем package.json и package-lock.json
COPY package*.json ./

# Устанавливаем зависимости
RUN npm install

# Копируем весь исходный код
COPY . .

# Генерируем Prisma клиент
RUN npx prisma generate

# Собираем приложение
RUN npm run build

# Копируем скрипт ожидания и даем ему права на выполнение
COPY wait-for-db.sh /frontend/wait-for-db.sh
RUN chmod +x /frontend/wait-for-db.sh

# Запуск скрипта ожидания базы данных перед стартом приложения
CMD ["/bin/bash", "/frontend/wait-for-db.sh"]