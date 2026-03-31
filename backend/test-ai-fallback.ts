import axios from 'axios';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env') });

const openRouterKey = process.env.OPENROUTER_API_KEY;
const groqKey = process.env.GROQ_API_KEY;
const geminiKey = process.env.GEMINI_API_KEY;

const systemPrompt = 'You are AgriLink AI, an expert agricultural advisor.';
const prompt = 'What are the best practices for irrigation in a dry season?';

async function testTier1() {
  console.log('\n--- TESTING TIER 1: GEMINI ---');
  try {
    if (!geminiKey) throw new Error('Gemini API key missing');
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
      {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        system_instruction: { parts: [{ text: systemPrompt }] }
      },
      { timeout: 10000 }
    );
    console.log('Tier 1 Success:', response.data.candidates[0].content.parts[0].text.substring(0, 100) + '...');
  } catch (err: any) {
    console.error('Tier 1 Failed:', err.response?.data || err.message);
  }
}

async function testTier2() {
  console.log('\n--- TESTING TIER 2: OPENROUTER ---');
  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'meta-llama/llama-4-maverick:free',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${openRouterKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );
    console.log('Tier 2 Success:', response.data.choices[0].message.content.substring(0, 100) + '...');
  } catch (err: any) {
    console.error('Tier 2 Failed:', err.message);
  }
}

async function testTier3() {
  console.log('\n--- TESTING TIER 3: GROQ ---');
  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${groqKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );
    console.log('Tier 3 Success:', response.data.choices[0].message.content.substring(0, 100) + '...');
  } catch (err: any) {
    console.error('Tier 3 Failed:', err.message);
  }
}

async function runAll() {
  await testTier1();
  await testTier2();
  await testTier3();
}

runAll();
