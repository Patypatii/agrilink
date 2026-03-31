import axios from 'axios';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const duckDuckGoSearch = async (query: string, retries = 3): Promise<string | null> => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        timeout: 15000
      });

      const rawHtml: string = response.data;

      // Try to find result snippets
      const snippetMatch = rawHtml.match(/class="result__snippet">([\s\S]*?)<\/(?:a|div|span)>/g);
      let snippets = (snippetMatch || [])
        .map((s: string) => s.replace(/<[^>]*>?/gm, '').trim())
        .join('\n\n');

      // Fallback: strip full page HTML
      if (!snippets || snippets.length < 100) {
        snippets = rawHtml
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<[^>]*>?/gm, ' ')
          .replace(/\s{2,}/g, ' ')
          .substring(0, 10000);
      }

      if (snippets && snippets.length > 100) return snippets;
    } catch (err: any) {
      console.warn(`⚠️ DuckDuckGo attempt ${attempt}/${retries} failed: ${err.message}`);
      if (attempt < retries) await sleep(2000 * attempt); // exponential backoff
    }
  }
  return null;
};

export const fetchLiveWebMarketData = async (crop: string) => {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_API_KEY) {
    console.warn('⚠️ Missing GROQ_API_KEY for real-time market extraction');
    return null;
  }

  try {
    console.log(`🔍 Searching DuckDuckGo for live ${crop} prices in Kenya...`);

    const snippets = await duckDuckGoSearch(`current market price of ${crop} per kg in Kenya 2026 KES`);
    if (!snippets) {
      console.warn(`⚠️ No data found for ${crop} after retries.`);
      return null;
    }

    console.log(`✅ Extracted ${snippets.length} chars of search data.`);

    // Build the last 7 ISO date strings to guide the AI
    const dates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    const extractionResponse = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `You are a market data analyst. Extract or estimate realistic KES/kg prices for ${crop} in Kenya. 
You MUST return EXACTLY 7 data points for the following dates: ${dates.join(', ')}.
Return ONLY valid JSON: {"prices": [{"price": <number_KES_per_kg>, "date": "<YYYY-MM-DD>"}]}.
Use the search results for guidance. If exact daily prices are unavailable, interpolate realistic values based on known trends.
Typical ranges: Maize 40-60, Wheat 130-180, Coffee 750-900, Beans 160-210, Tea 300-380 KES/kg.`
        },
        {
          role: 'user',
          content: `Search Results:\n${snippets}\n\nProvide 7-day price history for ${crop} in Kenya.`
        }
      ],
      response_format: { type: 'json_object' }
    }, {
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const content = JSON.parse(extractionResponse.data.choices[0].message.content);
    const prices = content.prices || content;

    if (!Array.isArray(prices) || prices.length === 0) {
      console.warn(`⚠️ AI returned no price array for ${crop}`);
      return null;
    }

    console.log(`📊 AI extracted ${prices.length} price points for ${crop}`);
    return prices;
  } catch (error: any) {
    console.error(`❌ Web Search Sync Error (${crop}):`, error.message);
  }
  return null;
};
