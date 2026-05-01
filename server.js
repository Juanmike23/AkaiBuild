import express from 'express';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import cors from 'cors';


dotenv.config(); // loads HF_API_KEY from .env

const app = express();
app.use(express.json());
app.use(cors()); // allow all origins for testing

app.post('/chat', async (req, res) => {
  const { message } = req.body;

  try {
  const hfResponse = await fetch(
  'https://api-inference.huggingface.co/models/microsoft/DialoGPT-small',
  {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.HF_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ inputs: message })
  }
);

    const data = await hfResponse.json();
    const reply = data[0]?.generated_text || "I didn't understand that.";

    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ reply: "Something went wrong" });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Test server running on http://localhost:${PORT}`));