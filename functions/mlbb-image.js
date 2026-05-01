import axios from "axios";

export async function handler(event) {
  try {
    const { url } = event.queryStringParameters || {};
    if (!url) return { statusCode: 400, body: "Missing url" };

    const response = await axios.get(url, {
      responseType: "arraybuffer",
      headers: {
        "User-Agent": "Mozilla/5.0",
        Referer: "https://liquipedia.net/mobilelegends/",
      },
    });

    return {
      statusCode: 200,
      headers: { "Content-Type": response.headers["content-type"] },
      body: Buffer.from(response.data, "binary").toString("base64"),
      isBase64Encoded: true,
    };
  } catch (err) {
    console.error(err.message);
    return { statusCode: 500, body: "Image fetch failed" };
  }
}