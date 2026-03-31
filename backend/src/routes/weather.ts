import express from 'express';
import { getWeather, getWeatherAlertDetail } from '../controllers/weather.js';

const router = express.Router();

router.get('/', getWeather);
router.get('/alert/:id', getWeatherAlertDetail);

export default router;
