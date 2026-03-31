import axios from 'axios';
import PriceTrend from '../models/PriceTrend.js';
import { fetchMarketstackPrices } from './marketstack.js';
import { fetchAIPriceEstimation } from './marketSearch.js';

export const getAccessToken = async () => {
  const API_KEY = process.env.UJUZI_KILIMO_API_KEY;
  // According to the API Playground docs, the API Key itself can be used as the Bearer token
  return API_KEY;
};

import { fetchLiveWebMarketData } from './webSearch.js';

export const syncMarketPrices = async (targetCrop: string = 'Wheat') => {
  console.log(`📡 Starting Multi-Source Sync for ${targetCrop}...`);
  
  // 1. Try Ujuzi Kilimo (Kenyan Primary)
  const ujuziToken = await getAccessToken();
  if (ujuziToken) {
    try {
      console.log('Trying Ujuzi Kilimo...');
      // Try multiple possible endpoints
      const endpoints = [
        'https://farmsuite.ujuzikilimo.com/api/market_data',
        'https://farmsuite.ujuzikilimo.com/api/v1/market_data'
      ];
      
      for (const url of endpoints) {
        try {
          const response = await axios.get(url, {
            headers: { 'Authorization': `Bearer ${ujuziToken}` }
          });
          const data = response.data.data || response.data;
          if (Array.isArray(data) && data.length > 0) {
            for (const item of data) {
              const name = item.crop_name || item.name || item.commodity;
              if (name === targetCrop || !targetCrop) {
                await PriceTrend.findOneAndUpdate(
                  { crop: name },
                  { price: Number(item.price || item.current_price || item.value), date: new Date() },
                  { upsert: true, returnDocument: 'after' }
                );
              }
            }
            console.log(`✅ Synced ${targetCrop} via Ujuzi Kilimo (${url})`);
            return;
          }
        } catch (e) {}
      }
    } catch (e: any) { console.warn('Ujuzi Kilimo failed:', e.message); }
  }

  // 2. Try Marketstack (Secondary)
  console.log('Trying Marketstack...');
  const msPrices = await fetchMarketstackPrices(targetCrop);
  if (msPrices && msPrices.length > 0) {
    await PriceTrend.deleteMany({ crop: targetCrop });
    for (const p of msPrices) {
      await PriceTrend.create({ crop: targetCrop, price: p.price, date: p.date });
    }
    console.log('✅ Synced via Marketstack');
    return;
  }

  // 3. Try Real-Time Web Search (Tertiary)
  console.log('Trying Real-Time Web Search Fallback...');
  const webPrices = await fetchLiveWebMarketData(targetCrop);
  if (webPrices && Array.isArray(webPrices) && webPrices.length > 0) {
    await PriceTrend.deleteMany({ crop: targetCrop });
    
    const docs = webPrices.map(p => ({
      crop: targetCrop,
      price: p.price,
      date: new Date(p.date)
    }));
    
    await PriceTrend.insertMany(docs);
    console.log(`✅ Synced ${targetCrop} via Real-Time Web Search (${webPrices.length} points)`);
    return;
  }
};
