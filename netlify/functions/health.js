// netlify/functions/health.js
export default async () => {
  return new Response(
    JSON.stringify({
      status: "ok",
      service: "ai-backend",
      time: new Date().toISOString(),
    }),
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
};