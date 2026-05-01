import fetch from 'node-fetch'

export async function handler(event, context) {
  const { message } = JSON.parse(event.body)
  
  const hf_response = await fetch(
    'https://api-inference.huggingface.co/models/gpt2',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: message }),
    }
  )

  const data = await hf_response.json()
  const reply = data[0]?.generated_text || "I didn't understand that."

  return {
    statusCode: 200,
    body: JSON.stringify({ reply }),
  }
}