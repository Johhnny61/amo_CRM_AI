import express from 'express';
import { generateReply } from './gptService.js';
import { sendMessageToAmo } from './amoService.js';

const router = express.Router();

router.post('/webhook', async (req, res) => {
  try {
    console.log('Webhook body:', req.body);
    const { message, chat_id } = req.body;
    if (!message || !chat_id) {
      return res.status(400).json({ error: 'Нет message или chat_id' });
    }
    console.log('Входящее сообщение:', message);
    const reply = await generateReply(message.text);
    console.log('Ответ ИИ:', reply);
    await sendMessageToAmo(chat_id, reply);
    res.status(200).json({ status: 'ok' });
  } catch (error) {
    console.error('Ошибка webhookHandler:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router; 