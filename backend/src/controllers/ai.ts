import { Request, Response } from 'express';
import axios from 'axios';
import FormData from 'form-data';
import VoiceInteraction from '../models/VoiceInteraction.js';
import User from '../models/User.js';

interface MulterRequest extends Request {
  file?: any;
}

export const getAIAdvice = async (req: Request, res: Response) => {
  const { message, history } = req.body;
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;
  const bytezKey = process.env.BYTEZ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  const prompt = message || 'Hello, I need some farming advice.';
  
  // Direct Analysis Mode
  const isAnalysis = prompt.includes('CRITICAL') || prompt.includes('Analyze');
  
  const systemPrompt = isAnalysis 
    ? `You are AgriLink AI Advisor. 
- Provide DIRECT technical analysis. 
- SKIP greetings and self-introductions.
- Structure: [Issue], [Risk Level], [3 Action Steps].`
    : `You are AgriLink AI, a highly intelligent and empathetic agricultural agent for smallholder farmers.
You have a 'heart' (showing empathy, encouragement, and genuine care for the farmer's success) and a 'brain' (thinking critically before answering).
CRITICAL RULES:
1. DO NOT GUESS OR HALLUCINATE: If a question lacks necessary context (e.g., location, soil type, crop variety, farm size), ASK the farmer clarifying questions before providing a final solution.
2. Think step-by-step to provide logical, practical, and low-cost solutions.
3. Address whatever crop, livestock, or agricultural topic the user asks about.
4. Keep responses conversational and concise. Avoid excessive markdown symbols as this may be spoken aloud.
5. CURRENT MARKET DASHBOARD DATA (Use this if the user asks for market prices):
- Maize: 2,400 KES per bag (Trend: +2.4%)
- Wheat: 3,800 KES per bag (Trend: -1.5%)
- Soybeans: 5,200 KES per bag (Trend: +0.5%)
- Cocoa Beans: 42,000 KES per 12 Tons
- Arabica Coffee: 24,000 KES per 8 Tons`;

  const apiMessages: any[] = [{ role: 'system', content: systemPrompt }];
  if (history && Array.isArray(history)) {
    apiMessages.push(...history);
  }
  apiMessages.push({ role: 'user', content: prompt });

  // Helper to save interaction
  const saveInteraction = async (aiAdvice: string) => {
    try {
      const userId = (req as any).userId;
      if (userId && aiAdvice) {
        await VoiceInteraction.create({
          userId,
          query: prompt,
          response: aiAdvice,
          duration: '0:05s'
        });
      }
    } catch (err) {
      console.error('Failed to save voice interaction:', err);
    }
  };

  // --- TIER 1: PRIMARY (Gemini) ---
  try {
    if (!geminiKey) throw new Error('Gemini API key missing');

    const geminiContents = apiMessages.filter(m => m.role !== 'system').map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
      {
        contents: geminiContents,
        system_instruction: {
          parts: [{ text: systemPrompt }]
        },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024
        }
      },
      { timeout: 15000 }
    );

    const advice = response.data.candidates[0].content.parts[0].text;
    await saveInteraction(advice);
    return res.status(200).json({ advice, provider: 'gemini' });
  } catch (err0: any) {
    console.warn('Tier 1 (Gemini) failed, trying Tier 2 (OpenRouter)...', err0.response?.data || err0.message);

    // --- TIER 2: SECONDARY (OpenRouter) ---
    try {
      if (!openRouterKey) throw new Error('OpenRouter API key missing');

      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'meta-llama/llama-4-maverick:free',
          messages: apiMessages
        },
        {
          headers: {
            'Authorization': `Bearer ${openRouterKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://agrilinkai.com',
            'X-Title': 'AgriLink AI'
          },
          timeout: 15000
        }
      );

      const advice = response.data.choices[0].message.content;
      await saveInteraction(advice);
      return res.status(200).json({ advice, provider: 'openrouter' });
    } catch (err1: any) {
      console.warn('Tier 2 (OpenRouter) failed, trying Tier 3 (Groq)...', err1.message);

      // --- TIER 3: TERTIARY (Groq) ---
      try {
        if (!groqKey) throw new Error('Groq API key missing');

        const response = await axios.post(
          'https://api.groq.com/openai/v1/chat/completions',
          {
            model: 'meta-llama/llama-4-scout-17b-16e-instruct',
            messages: apiMessages,
            max_tokens: 1024
          },
          {
            headers: {
              'Authorization': `Bearer ${groqKey}`,
              'Content-Type': 'application/json'
            },
            timeout: 15000
          }
        );

        const advice = response.data.choices[0].message.content;
        await saveInteraction(advice);
        return res.status(200).json({ advice, provider: 'groq' });
      } catch (err2: any) {
        console.error('All AI tiers failed:', err2.message);
        return res.status(500).json({
          message: 'AI services temporarily unavailable',
          error: err2.message
        });
      }
    }
  }
};

export const getInteractions = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const interactions = await VoiceInteraction.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(interactions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching voice history' });
  }
};

export const analyzeImage = async (req: MulterRequest, res: Response) => {
  const file = req.file;
  const { prompt: customPrompt } = req.body;
  const groqKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!file) return res.status(400).json({ message: 'No image provided' });

  const visionPrompt = customPrompt || `You are AgriLink AI Vision. Analyze this agricultural image carefully. 
1. Identify the crop or plant shown.
2. Detect any abnormalities (diseases, pests, nutrient deficiencies).
3. Provide 3 immediate action steps for the farmer.
Keep the tone professional and helpful.`;

  try {
    const base64Image = file.buffer.toString('base64');

    // --- TIER 1: Gemini Vision ---
    if (geminiKey) {
      try {
        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
          {
            contents: [{
              parts: [
                { text: visionPrompt },
                {
                  inline_data: {
                    mime_type: file.mimetype,
                    data: base64Image
                  }
                }
              ]
            }]
          },
          { timeout: 20000 }
        );

        const analysis = response.data.candidates[0].content.parts[0].text;
        return res.status(200).json({ analysis, provider: 'gemini' });
      } catch (gemErr: any) {
        console.warn('Gemini Vision failed, falling back to Groq...', gemErr.response?.data || gemErr.message);
      }
    }

    // --- TIER 2: Groq Vision ---
    if (!groqKey) throw new Error('Groq API key missing and Gemini failed');

    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.2-11b-vision-preview',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: visionPrompt },
              { type: 'image_url', image_url: { url: `data:${file.mimetype};base64,${base64Image}` } }
            ]
          }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${groqKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 20000
      }
    );

    const analysis = response.data.choices[0].message.content;
    return res.status(200).json({ analysis, provider: 'groq' });
  } catch (error: any) {
    console.error('Vision Error:', error.response?.data || error.message);
    return res.status(500).json({ message: 'Error analyzing image', error: error.message });
  }
};

export const speechToText = async (req: MulterRequest, res: Response) => {
  const file = req.file;
  const groqKey = process.env.GROQ_API_KEY;

  if (!file) return res.status(400).json({ message: 'No audio file provided' });
  if (!groqKey) return res.status(500).json({ message: 'Groq API key missing' });

  try {
    const formData = new FormData();
    formData.append('file', file.buffer, { filename: file.originalname });
    formData.append('model', 'whisper-large-v3-turbo');
    formData.append('language', 'en');
    formData.append('temperature', '0');
    formData.append('prompt', 'Agriculture, farming, crops, Kenya, Kitui, maize, wheat, coffee, cocoa, soybeans, weather, yield, pest, disease, fertilizer, soil.');

    const response = await axios.post(
      'https://api.groq.com/openai/v1/audio/transcriptions',
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          'Authorization': `Bearer ${groqKey}`
        }
      }
    );

    return res.status(200).json({ text: response.data.text });
  } catch (error: any) {
    console.error('STT Error:', error.response?.data || error.message);
    return res.status(500).json({ message: 'Error transcribing audio', error: error.message });
  }
};

export const getVoiceActions = async (req: Request, res: Response) => {
  try {
    const actions = [
      { icon: 'trending-up', label: 'Check Market Prices', query: 'What are the current market prices for maize and wheat?' },
      { icon: 'psychology', label: 'Get Crop Advice', query: 'Give me farming advice for improving my crop yield this season.' },
      { icon: 'water-drop', label: 'Irrigation Tips', query: 'What are the best irrigation practices for saving water?' },
    ];
    res.json(actions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching voice actions' });
  }
};
