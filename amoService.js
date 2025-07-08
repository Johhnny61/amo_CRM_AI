import axios from 'axios';
import { getAccessToken } from './authService.js';

// Отправить сообщение в чат amoCRM
export async function sendMessageToAmo(chat_id, message) {
  const access_token = await getAccessToken();
  const url = `https://www.amocrm.ru/api/v4/chats/messages`;
  const data = {
    chat_id,
    message: {
      text: message,
      type: 'text',
    },
  };
  try {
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