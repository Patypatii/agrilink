import express from 'express';
import { 
  getDashboardInsights, 
  getPriceTrends, 
  getMarketData, 
  getFarmers, 
  getAdvisoryData, 
  getAdvisoryById,
  getDashboardStats,
  getOfflineSettings,
  getLabResults 
} from '../controllers/dashboard.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.get('/insights', getDashboardInsights);
router.get('/trends', getPriceTrends);
router.get('/market', getMarketData);
router.get('/farmers', getFarmers);
router.get('/advisory', auth, getAdvisoryData);
router.get('/advisory/:id', auth, getAdvisoryById);
router.get('/stats', getDashboardStats);
router.get('/offline-settings', getOfflineSettings);
router.get('/lab-results', getLabResults);

import { syncMarketPrices } from '../services/ujuziKilimo.js';

router.get('/sync-test', async (req, res) => {
  const crop = req.query.crop as string || 'Coffee';
  try {
    await syncMarketPrices(crop);
    res.json({ success: true, message: `Sync completed for ${crop}.` });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
