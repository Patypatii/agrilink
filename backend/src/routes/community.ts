import { Router } from 'express';
import { getCommunityHub } from '../controllers/community.js';

const router = Router();

router.get('/hub', getCommunityHub);

export default router;
