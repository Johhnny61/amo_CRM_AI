import express from 'express';
import dotenv from 'dotenv';
import webhookHandler from './webhookHandler.js';
import pool from './db.js';
import axios from 'axios';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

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

app.get('/oauth/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) {
    return res.status(400).send('Нет code в query');
  }
  // Здесь обмен code на токены
  try {
    const data = {
      client_id: process.env.AMO_CLIENT_ID,
      client_secret: process.env.AMO_CLIENT_SECRET,
      grant_type: 'authorization_code',
      code,
      redirect_uri: process.env.AMO_REDIRECT_URI,
    };
    const response = await axios.post('https://www.amocrm.ru/oauth2/access_token', data);
    // Можно сразу сохранить токены в базу, если хотите
    // await saveTokens(response.data);
    res.send('Токены успешно получены! Скопируйте refresh_token в Railway: ' + response.data.refresh_token);
  } catch (error) {
    res.status(500).send('Ошибка обмена code на токены: ' + (error.response?.data?.hint || error.message));
  }
});

app.use(cors({
    origin:'https://mobilonchatitt8.amocrm.ru',
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Authorization", "Content-Type"]
  }));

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

  