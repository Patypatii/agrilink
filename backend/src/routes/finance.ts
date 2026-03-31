import { Router } from 'express';
import { getFinanceScore, getFinanceDashboard, getFinanceTips, applyLoan } from '../controllers/finance.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/score', auth, getFinanceScore);
router.get('/dashboard', auth, getFinanceDashboard);
router.get('/tips', getFinanceTips);
router.post('/apply', auth, applyLoan);

export default router;
