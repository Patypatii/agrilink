import express from 'express';
import multer from 'multer';
import { getAIAdvice, analyzeImage, speechToText, getVoiceActions, getInteractions } from '../controllers/ai.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/chat', auth, getAIAdvice);
router.post('/analyze-image', [auth, upload.single('image')], analyzeImage);
router.post('/speech-to-text', [auth, upload.single('audio')], speechToText);
router.get('/voice-actions', getVoiceActions);
router.get('/history', auth, getInteractions);

export default router;
