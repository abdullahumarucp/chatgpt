// import express from 'express';
// import axios from 'axios';
// import cors from 'cors';
// import Groq from "groq-sdk";
// import dotenv from "dotenv";

// dotenv.config();

// const app = express();
// app.use(cors());
// app.use(express.json());
// const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });


// app.post('/chat', async (req, res) => {
//   try {
//     const { message } = req.body;

//     if (!message || !message.trim()) {
//       return res.status(400).json({ reply: 'Message cannot be empty' });
//     }

//     const response = await axios.post(
//       console.log(' error in grok'),
//       'https://api.x.ai/v1/chat/completions',
//       {
//         model: 'grok-4',
//         messages: [
//           { role: 'system', content: 'You are a helpful procurement AI.' },
//           { role: 'user', content: message }
//         ]
//       },
//       {
//         headers: {
//   Authorization: `Bearer ${process.env.GROK_API_KEY}`,
//   'Content-Type': 'application/json',
// },

//         timeout: 30000,
//       }
//     );

//     res.json({
//       reply: response.data.choices[0].message.content,
//     });

//   } catch (error) {
//     console.error('GROK ERROR:', error.response?.data || error.message);
//     res.status(500).json({ reply: 'AI service unavailable' });
    
//   }
// });

// app.listen(3000, () => {
//   console.log(' Grok backend running on http://localhost:3000');
  
// });

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config(); // Must come first

// Quick check for API key
if (!process.env.GROQ_API_KEY) {
  console.error("❌ GROQ_API_KEY is missing! Add it to your .env file.");
  process.exit(1);
}

// Initialize Groq client
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const app = express();
app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ reply: "Message cannot be empty" });
  }

  try {
    // Send user message to Groq
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b", // or another Groq model
      messages: [
        { role: "system", content: "You are a helpful procurement AI." },
        { role: "user", content: message },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    const reply = completion.choices[0]?.message?.content || "No response";

    // Send reply back to frontend
    res.json({ reply });
  } catch (err) {
    console.error("🚨 Error calling Groq API:", err.response?.data || err.message);

    // Send friendly error message to frontend
    res.status(500).json({ reply: "AI service unavailable. Check server logs." });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Groq backend running on http://localhost:${PORT}`);
});
