# amoCRM GPT-бот

Бэкенд на Node.js для автоматических ответов клиентам в чатах amoCRM с помощью OpenAI GPT-4o.

## Функционал
- Получает сообщения клиентов из amoCRM (webhook)
- Генерирует ответ через OpenAI (GPT-4o)
- Отправляет ответ обратно в чат amoCRM
- Хранит и обновляет токены amoCRM через PostgreSQL
- Логирует запросы и ошибки

## Стек
- Node.js, Express.js
- Axios, dotenv
- PostgreSQL (pg)
- OpenAI API

## Переменные окружения (.env)
```
AMO_CLIENT_ID=...
AMO_CLIENT_SECRET=...
AMO_REDIRECT_URI=...
AMO_REFRESH_TOKEN=...
OPENAI_API_KEY=...
PORT=3000
DATABASE_URL=postgres://user:pass@host:port/db
```

## Быстрый старт
1. Клонируйте репозиторий
2. Установите зависимости:
   ```
   npm install
   ```
3. Создайте базу данных и таблицу для токенов:
   ```sql
   CREATE TABLE tokens (
     service TEXT PRIMARY KEY,
     access_token TEXT,
     refresh_token TEXT,
     expires_at TIMESTAMP
   );
   ```
4. Заполните .env
5. Запустите сервер:
   ```
   npm run dev
   ```
6. Настройте webhook входящих сообщений в amoCRM на адрес:
   ```
   POST http://<ваш_сервер>/webhook
   ```

## Структура
- `index.js` — точка входа
- `webhookHandler.js` — обработка входящих сообщений
- `gptService.js` — интеграция с OpenAI
- `amoService.js` — отправка сообщений в amoCRM
- `authService.js` — авторизация и обновление токенов amoCRM
- `db.js` — подключение к PostgreSQL

## Логи
- Все запросы и ответы логируются в консоль
- Ошибки выводятся с деталями

## Примечания
- Для работы необходимы действующие ключи amoCRM и OpenAI
- Токены amoCRM автоматически обновляются 