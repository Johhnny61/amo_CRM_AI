import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const ASSISTANT_ID = process.env.OPENAI_ASSISTANT_ID;

export async function generateReply(clientMessage) {
  try {
    // 1. Создаём thread
    const thread = await openai.beta.threads.create();
    // 2. Запускаем ассистента
    const run = await openai.beta.threads.runs.create(thread.id, {
      assistant_id: ASSISTANT_ID,
      // Передаём сообщение пользователя
      instructions: clientMessage
    });
    // 3. Ждём завершения run
    let status;
    do {
      const runStatus = await openai.beta.threads.runs.retrieve(thread.id, run.id);
      status = runStatus.status;
      if (status !== 'completed') await new Promise(r => setTimeout(r, 1000));
    } while (status !== 'completed');
    // 4. Получаем ответ ассистента
    const messages = await openai.beta.threads.messages.list(thread.id);
    const reply = messages.data.find(m => m.role === 'assistant');
    return reply.content[0].text.value;
  } catch (error) {
    console.error('Ошибка OpenAI Assistant:', error.response?.data || error.message);
    throw new Error('OpenAI Assistant не отвечает');
  }
} 