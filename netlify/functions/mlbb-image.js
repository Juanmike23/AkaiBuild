import fetch from "node-fetch";

export async function handler(event) {
  const { url } = event.queryStringParameters;

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; YourAppName/1.0)" }
    });

    if (!response.ok) {
      return { statusCode: response.status, body: "Failed to fetch image" };
    }

    const buffer = await response.arrayBuffer();
    return {
      statusCode: 200,
      headers: { "Content-Type": "image/jpeg" },
      body: Buffer.from(buffer).toString("base64"),
      isBase64Encoded: true,
    };
  } catch (err) {
    return { statusCode: 500, body: "Error fetching image" };
  }
}