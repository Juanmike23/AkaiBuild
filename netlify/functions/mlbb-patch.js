import axios from "axios";
import * as cheerio from "cheerio";

export async function handler() {
  try {
    const response = await axios.get("https://liquipedia.net/mobilelegends/api.php", {
      params: { action: "parse", page: "Main_Page", format: "json" },
    });

    const html = response.data.parse.text["*"];
    const $ = cheerio.load(html);
    const text = $("body").text();

    const match = text.match(/Patch\s*(\d+(\.\d+)+)/i);

    return {
      statusCode: 200,
      body: JSON.stringify({ patch: match ? match[1] : "Patch not found" }),
    };
  } catch (err) {
    console.error(err.message);
    return { statusCode: 500, body: JSON.stringify({ error: "Failed to fetch patch" }) };
  }
}