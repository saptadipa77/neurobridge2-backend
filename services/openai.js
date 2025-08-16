// backend/services/openai.js
/*const axios = require('axios');

const openai = axios.create({
  baseURL: 'https://api.openai.com/v1',
  headers: {
    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    'Content-Type': 'application/json'
  }
});

async function summarizeTextToMemory(transcript) {
  const response = await openai.post('/chat/completions', {
    model: 'gpt-4',
    messages: [
      { role: 'system', content: 'Summarize this transcript into a memory journal entry. Make it short and meaningful.' },
      { role: 'user', content: transcript }
    ],
    temperature: 0.7
  });

  const summary = response.data.choices[0].message.content.trim();
  return summary;
}

module.exports = {
  summarizeTextToMemory
};*/
// backend/services/openai.js
const { GoogleGenerativeAI } = require("@google/generative-ai");

// initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

async function summarizeTextToMemory(transcript) {
  const prompt = `Summarize this transcript into a memory journal entry. 
  Make it short and meaningful:\n\n${transcript}`;

  // load Gemini model
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const result = await model.generateContent(prompt);

  // extract plain text
  const summary = result.response.text();

  return summary.trim();
}

module.exports = {
  summarizeTextToMemory
};
