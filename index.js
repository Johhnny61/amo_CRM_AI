import express from 'express';
import dotenv from 'dotenv';
import webhookHandler from './webhookHandler.js';
import pool from './db.js';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Логирование сырого тела запроса
app.use((req, res, next) => {
  let data = '';
  req.on('data', chunk => { data += chunk; });
  req.on('end', () => {
    if (data) console.log('Raw body:', data);
    next();
  });
});

// Поддержка urlencoded и json
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Логирование всех запросов
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  console.log('Headers:', req.headers);
  next();
});

app.post('/', (req, res) => {
  console.log('POST / body:', req.body);
  res.status(200).send('ok');
});

app.use('/', webhookHandler);

app.get('/', (req, res) => {
  res.send('amoCRM GPT-бот работает');
});

// Проверка подключения к БД
pool.connect()
  .then(() => {
    console.log('Подключено к базе данных');
    app.listen(PORT, () => {
      console.log(`Сервер запущен на порту ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Ошибка подключения к базе данных:', err.message);
    process.exit(1);
  }); 