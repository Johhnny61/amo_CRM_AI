import express from 'express';
import { generateReply } from './gptService.js';
import { sendMessageToAmo } from './amoService.js';

const router = express.Router();

router.post('/webhook', async (req, res) => {
  try {
    console.log('Webhook body:', req.body);
    if (req.body.message && req.body.message.add) {
      console.log('message.add:', req.body.message.add);
      const msg = req.body.message.add[0];
      if (!msg || !msg.text || !msg.chat_id) {
        return res.status(400).json({ error: 'Нет текста или chat_id' });
      }
      console.log('Входящее сообщение:', msg.text);
      const reply = await generateReply(msg.text);
      console.log('Ответ ИИ:', reply);
      await sendMessageToAmo(msg.chat_id, reply);
      return res.status(200).json({ status: 'ok' });
    }
    res.status(400).json({ error: 'Нет message.add' });
  } catch (error) {
    console.error('Ошибка webhookHandler:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router; 