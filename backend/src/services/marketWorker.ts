import { syncMarketPrices } from './ujuziKilimo.js';

const CROPS = ['Coffee', 'Wheat', 'Maize', 'Beans', 'Tea'];
const UPDATE_INTERVAL = 60 * 60 * 1000; // 1 Hour

export const startMarketWorker = () => {
  console.log('👷 Market Worker Started: Periodic sync enabled (Every 1h)');
  
  // Run once on startup
  syncAllCrops();

  // Schedule periodic runs
  setInterval(() => {
    console.log('⏰ Hourly Market Sync Triggered...');
    syncAllCrops();
  }, UPDATE_INTERVAL);
};

const syncAllCrops = async () => {
  console.log('🔄 Starting full crop price synchronization...');
  
  // Staggered parallel sync to prevent DB/I/O saturation
  const syncs = CROPS.map(async (crop, index) => {
    // Delay each crop by 2s to stagger requests
    await new Promise(resolve => setTimeout(resolve, index * 2000));
    try {
      await syncMarketPrices(crop);
    } catch (error: any) {
      console.error(`❌ Market Worker Error [${crop}]:`, error.message);
    }
  });

  await Promise.all(syncs);
  console.log('✅ Market Worker: All crops synchronized.');
};
