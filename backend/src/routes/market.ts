import express from 'express';
import {
  getAllTrades,
  getMarketStats,
  createTrade,
  getMyTrades,
  updateTradeStatus,
  initiateTrade,
  deleteTrade,
  getTradeById,
  manualSync,
} from '../controllers/market.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Public endpoints
router.get('/', getAllTrades);
router.get('/stats', getMarketStats);

// Authenticated endpoints
router.post('/', auth, createTrade);
router.get('/my', auth, getMyTrades);
router.get('/:id', auth, getTradeById);
router.post('/:id/initiate', auth, initiateTrade);   // Buyer kicks off trade
router.patch('/:id/status', auth, updateTradeStatus);
router.delete('/:id', auth, deleteTrade);
router.post('/sync', auth, manualSync);

export default router;

