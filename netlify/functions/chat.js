import axios from "axios";

export async function handler(event, context) {

  console.log("HF_API_TOKEN exists?", !!process.env.HF_API_TOKEN); // true/false only
  try {
    const { message, messagesHistory } = JSON.parse(event.body);

    const response = await axios.post(
      "https://router.huggingface.co/v1/chat/completions",
      {
        model: "Qwen/Qwen2.5-Coder-7B-Instruct",
        messages: [...(messagesHistory || []), { role: "user", content: message }],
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
      body: JSON.stringify({ reply: response.data.choices[0].message.content }),
    };
  } catch (err) {
    console.error(err.response?.data || err.message);
    return { statusCode: 500, body: JSON.stringify({ error: "Failed to get HF response" }) };
  }
}