import axios from 'axios';

const key = 'AIzaSyDecuuLWyRjwI_1ByrpxJH4FhDdgSGUsPI';
const models = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-flash-8b', 'gemini-1.5-pro'];

async function testModel(model) {
    console.log(`\n--- Testing Model: ${model} ---`);
    try {
        const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
            {
                contents: [{ parts: [{ text: "Hello" }] }]
            },
            { timeout: 10000 }
        );
        console.log(`✅ Success with ${model}:`, response.data.candidates[0].content.parts[0].text.substring(0, 50));
        return true;
    } catch (err) {
        console.log(`❌ Failed with ${model}:`, err.response?.data?.error?.message || err.message);
        return false;
    }
}

async function run() {
    for (const model of models) {
        await testModel(model);
    }
}

run();
