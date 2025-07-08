import { OpenAIApi, Configuration } from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

const SYSTEM_PROMPT = 'Ты чат-бот по продажам. Клиент пишет: [сообщение клиента]. Ответь как опытный менеджер: понятно, дружелюбно, но с пользой.';

export async function generateReply(clientMessage) {
  const prompt = `${SYSTEM_PROMPT}\n\nКлиент: ${clientMessage}\nМенеджер:`;
  try {
    const completion = await openai.createChatCompletion({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: clientMessage },
      ],
      max_tokens: 200,
      temperature: 0.7,
    });
    return completion.data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Ошибка OpenAI:', error.response?.data || error.message);
    throw new Error('OpenAI не отвечает');
  }
} 