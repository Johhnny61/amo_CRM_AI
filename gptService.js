import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const ASSISTANT_ID = process.env.OPENAI_ASSISTANT_ID;

export async function generateReply(clientMessage) {
  try {
    // 1. Создаём thread
    const thread = await openai.beta.threads.create();
    // 2. Добавляем сообщение пользователя
    await openai.beta.threads.messages.create(thread.id, {
      role: 'user',
      content: clientMessage,
    });
    // 3. Запускаем ассистента
    const run = await openai.beta.threads.runs.create(thread.id, {
      assistant_id: ASSISTANT_ID,
    });
    // 4. Ждём завершения run
    let status = run.status;
    let runStatus = run;
    while (!['completed', 'failed', 'cancelled', 'expired'].includes(status)) {
      await new Promise(r => setTimeout(r, 1000));
      runStatus = await openai.beta.threads.runs.retrieve(thread.id, run.id);
      status = runStatus.status;
      console.log('Assistant run status:', status);
    }
    if (status !== 'completed') {
      throw new Error('Assistant run не завершён: ' + status);
    }
    // 5. Получаем ответ ассистента
    const messages = await openai.beta.threads.messages.list(thread.id);
    const assistantMsg = messages.data.find(m => m.role === 'assistant');
    if (!assistantMsg) throw new Error('Нет ответа ассистента');
    const textPart = assistantMsg.content.find(c => c.type === 'text');
    if (!textPart) throw new Error('Нет текстового ответа ассистента');
    return textPart.text.value;
  } catch (error) {
    console.error('Ошибка OpenAI Assistant:', error.response?.data || error.message);
    throw new Error('OpenAI Assistant не отвечает');
  }
} 