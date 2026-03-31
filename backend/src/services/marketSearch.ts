import axios from 'axios';

const GROQ_API_KEY = process.env.GROQ_API_KEY;

export const fetchAIPriceEstimation = async (crop: string) => {
  if (!GROQ_API_KEY) return null;

  try {
    const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
      model: 'llama3-70b-8192',
      messages: [
        { role: 'system', content: 'You are a market data assistant. Return ONLY JSON.' },
        { role: 'user', content: `Provide approximate market prices for ${crop} in Kenya for the last 7 days. Return JSON exactly like this: {"prices": [{"price": 100, "date": "2026-03-24"}]}` }
      ],
      response_format: { type: "json_object" }
    }, {
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const content = JSON.parse(response.data.choices[0].message.content);
    return content.prices || content;
  } catch (error: any) {
    console.error(`❌ AI Price Estimation Error (${crop}):`, error.message);
  }
  return null;
};
