import express from 'express';
import { signup, login, getProfile, updateProfile, getUserById } from '../controllers/auth.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/profile', auth, getProfile);
router.get('/users/:id', auth, getUserById); // Get public profile of any user
router.patch('/profile', auth, updateProfile);

export default router;
