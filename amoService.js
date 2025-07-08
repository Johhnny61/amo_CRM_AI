import axios from 'axios';
import { getAccessToken } from './authService.js';
import dotenv from 'dotenv';
dotenv.config();
const AMO_DOMAIN = process.env.AMO_DOMAIN || 'mobilonchatitt8.amocrm.ru';
const url = `https://${AMO_DOMAIN}/api/v4/chats/messages`;

// Отправить сообщение в чат amoCRM
export async function sendMessageToAmo(chat_id, message) {
  const access_token = await getAccessToken();
  const data = {
    chat_id,
    message: {
      text: message,
      type: 'text',
    },
  };
  try {
    console.log('amoCRM URL:', url);
    console.log('chat_id:', chat_id);
    const res = await axios.post(url, data, {
      headers: {
        Authorization: `Bearer ${access_token}`,
        'Content-Type': 'application/json',
      },
    });
    console.log('amoCRM ответ:', res.data);
    return res.data;
  } catch (error) {
    console.error('Ошибка отправки в amoCRM:', error.response?.data || error.message);
    throw new Error('Ошибка отправки в amoCRM');
  }
} 