const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const Groq = require('groq-sdk');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(rateLimit({ windowMs: 60*1000, max: 30 }));

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = process.env.MODEL || 'llama-3.3-70b-versatile';

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'invalid messages' });
    }
    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 2048
    });
    res.json({ reply: completion.choices[0].message.content });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'AI service error' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, name: 'HOOSHINO', time: new Date().toISOString() });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`HOOSHINO Backend running on port ${PORT}`);
});
