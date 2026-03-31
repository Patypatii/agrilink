import express from 'express';
import { getMessages, sendMessage, getUnreadCount, getConversations } from '../controllers/messages.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.use(auth); // All message routes require authentication

router.get('/unread', getUnreadCount);              // GET  /api/messages/unread
router.get('/conversations', getConversations);     // GET  /api/messages/conversations
router.get('/:tradeId', getMessages);               // GET  /api/messages/:tradeId
router.post('/:tradeId', sendMessage);              // POST /api/messages/:tradeId

export default router;
