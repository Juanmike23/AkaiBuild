import axios from "axios";
import * as cheerio from "cheerio";

export async function handler() {
  try {
    const response = await axios.get("https://liquipedia.net/mobilelegends/api.php", {
      params: { action: "parse", page: "Akai", format: "json" },
    });

    const html = response.data.parse.text["*"];
    const $ = cheerio.load(html);
    const text = $(".mw-parser-output").text();

    function extract(label) {
      const match = text.match(new RegExp(label + ":(\\d+(\\.\\d+)?%?)", "i"));
      return match ? match[1] : "";
    }

    const stats = {
      hp: extract("HP"),
      hpRegen: extract("HP Regen"),
      mana: extract("Mana"),
      manaRegen: extract("Mana Regen"),
      physicalAttack: extract("Physical Attack"),
      physicalDefense: extract("Physical Defense"),
      magicPower: extract("Magic Power"),
      magicDefense: extract("Magic Defense"),
      attackSpeed: extract("Attack Speed"),
      attackSpeedRatio: extract("Attack Speed Ratio"),
      movementSpeed: extract("Movement Speed"),
    };

    const image = $("a.image img").first().attr("src");
    const imageUrl = image ? (image.startsWith("http") ? image : "https://liquipedia.net" + image) : null;

    return {
      statusCode: 200,
      body: JSON.stringify({ name: "Akai", image: imageUrl, stats }),
    };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ error: "Failed to fetch hero data" }) };
  }
}