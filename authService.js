import axios from 'axios';
import pool from './db.js';
import dotenv from 'dotenv';
dotenv.config();

const AMO_CLIENT_ID = process.env.AMO_CLIENT_ID;
const AMO_CLIENT_SECRET = process.env.AMO_CLIENT_SECRET;
const AMO_REDIRECT_URI = process.env.AMO_REDIRECT_URI;
const AMO_REFRESH_TOKEN = process.env.AMO_REFRESH_TOKEN;

console.log('AMO_CLIENT_ID:', AMO_CLIENT_ID);
console.log('AMO_CLIENT_SECRET:', AMO_CLIENT_SECRET ? '***' : undefined);
console.log('AMO_REDIRECT_URI:', AMO_REDIRECT_URI);
console.log('AMO_REFRESH_TOKEN:', AMO_REFRESH_TOKEN ? '***' : undefined);

// Получить токены из БД
export async function getTokens() {
  const res = await pool.query('SELECT * FROM tokens WHERE service = $1', ['amocrm']);
  console.log('getTokens() result:', res.rows);
  return res.rows[0];
}

// Сохранить токены в БД
export async function saveTokens({ access_token, refresh_token, expires_in }) {
  console.log('saveTokens() called:', { access_token: access_token ? '***' : undefined, refresh_token: refresh_token ? '***' : undefined, expires_in });
  await pool.query(
    `INSERT INTO tokens (service, access_token, refresh_token, expires_at)
     VALUES ($1, $2, $3, NOW() + ($4 || ' seconds')::interval)
     ON CONFLICT (service) DO UPDATE SET access_token = $2, refresh_token = $3, expires_at = NOW() + ($4 || ' seconds')::interval`,
    ['amocrm', access_token, refresh_token, expires_in]
  );
}

// Обновить токены через refresh_token
export async function refreshTokens() {
  const tokens = await getTokens();
  const refresh_token = tokens?.refresh_token || AMO_REFRESH_TOKEN;
  console.log('refreshTokens() using refresh_token:', refresh_token ? '***' : undefined);
  const url = `https://www.amocrm.ru/oauth2/access_token`;
  const data = {
    client_id: AMO_CLIENT_ID,
    client_secret: AMO_CLIENT_SECRET,
    grant_type: 'refresh_token',
    refresh_token,
    redirect_uri: AMO_REDIRECT_URI,
  };
  console.log('refreshTokens() POST data:', { ...data, client_secret: data.client_secret ? '***' : undefined, refresh_token: data.refresh_token ? '***' : undefined });
  try {
    const res = await axios.post(url, data);
    console.log('refreshTokens() response:', res.data);
    await saveTokens(res.data);
    return res.data.access_token;
  } catch (error) {
    console.error('refreshTokens() error:', error.response?.data || error.message);
    throw error;
  }
}

// Получить access_token, обновить если истёк
export async function getAccessToken() {
  const tokens = await getTokens();
  if (!tokens) {
    console.error('getAccessToken(): Нет токенов amoCRM');
    throw new Error('Нет токенов amoCRM');
  }
  if (new Date(tokens.expires_at) < new Date()) {
    console.log('getAccessToken(): access_token истёк, обновляю...');
    return await refreshTokens();
  }
  console.log('getAccessToken(): access_token валиден');
  return tokens.access_token;
} 