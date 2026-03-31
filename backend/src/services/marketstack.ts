import axios from 'axios';

export const fetchMarketstackPrices = async (symbol: string) => {
  const ACCESS_KEY = process.env.MARKETSTACK_API_KEY;
  const BASE_URL = 'http://api.marketstack.com/v1';
  if (!ACCESS_KEY) return null;

  try {
    const response = await axios.get(`${BASE_URL}/eod`, {
      params: {
        access_key: ACCESS_KEY,
        symbols: symbol,
        limit: 7
      }
    });

    if (response.data && response.data.data) {
      return response.data.data.map((item: any) => ({
        price: item.close,
        date: new Date(item.date)
      }));
    }
  } catch (error: any) {
    console.error(`❌ Marketstack Sync Error (${symbol}):`, error.response?.data || error.message);
  }
  return null;
};
