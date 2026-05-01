import axios from "axios";
import * as cheerio from "cheerio";

export async function handler(event) {
  try {
    const { url } = JSON.parse(event.body);
    if (!url) return { statusCode: 400, body: JSON.stringify({ error: "Missing URL" }) };

    let text = "";

    try {
      // Axios fetch
      const html = (
        await axios.get(url, {
          headers: { "User-Agent": "Mozilla/5.0" },
        })
      ).data;

      const $ = cheerio.load(html);
      text = $("p").text() || $("body").text();

      // Limit text for API
      text = text.slice(0, 4000);
    } catch (err) {
      console.error("Failed to fetch page content with Axios:", err.message);
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Failed to fetch page content with Axios" }),
      };
    }

    // Call HuggingFace API
    const response = await axios.post(
      "https://router.huggingface.co/v1/chat/completions",
      {
        model: "Qwen/Qwen2.5-Coder-7B-Instruct",
        messages: [
          {
            role: "user",
            content: `Summarize this webpage in 5 bullet points:\n\n${text}`,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.HF_API_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    return {
      statusCode: 200,
      body: JSON.stringify({ summary: response.data.choices[0].message.content }),
    };
  } catch (err) {
    console.error("HuggingFace API error:", err.response?.data || err.message);
    return { statusCode: 500, body: JSON.stringify({ error: "Failed to summarize" }) };
  }
}