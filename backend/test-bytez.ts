import axios from 'axios';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from backend root
dotenv.config({ path: join(__dirname, '.env') });

async function testBytez() {
  const bytezKey = process.env.BYTEZ_API_KEY;
  if (!bytezKey) {
    console.error('BYTEZ_API_KEY not found in .env');
    process.exit(1);
  }

  // Testing the /run pattern which is common in SDKs that have a .run() method
  const url = 'https://api.bytez.com/v1/models/google/flan-t5-base/run';
  
  const systemPrompt = 'You are AgriLink AI, an expert agricultural advisor.';
  const prompt = 'What are the best practices for irrigation in a dry season?';

  try {
    console.log(`Sending request to: ${url}`);
    const response = await axios.post(
      url,
      {
        text: `${systemPrompt}\n\nUser Question: ${prompt}\n\nAgriLink AI Response:`
      },
      {
        headers: {
          'Authorization': `Key ${bytezKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      }
    );

    console.log('Bytez Response Status:', response.status);
    console.log('Bytez Response Data:', JSON.stringify(response.data, null, 2));
    
    const advice = response.data.output || response.data.text || 'No output found';
    console.log('\n--- EXTRACTED ADVICE ---');
    console.log(advice);
    console.log('------------------------');

  } catch (error: any) {
    console.error('Bytez Test Failed:', error.response?.data || error.message);
  }
}

testBytez();
