import fetch from "node-fetch";
import * as cheerio from "cheerio";
import OpenAI from "openai";

export async function akaiHandler(req, res) {
  try {
    // ✅ Env is available here
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is missing");
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const page = await fetch(
      "https://liquipedia.net/mobilelegends/Patch_1.9.64"
    );

    const html = await page.text();
    const $ = cheerio.load(html);

    $("#toc, script, style, nav").remove();
    const text = $("#mw-content-text").text();

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: "You summarize Mobile Legends patch notes accurately. No guessing."
        },
        {
          role: "user",
          content: `
Here is Akai's patch history:

${text}

TASK:
- Extract ONLY the LATEST patch
- Bullet points
          `
        }
      ],
    });

    res.json({ reply: completion.choices[0].message.content });
  } catch (err) {
    console.error("Akai handler error:", err);
    res.status(500).json({ error: err.message });
  }
}
