export function helloHandler(req, res) {
  res.json({
    status: "ok",
    service: "ai-backend",
    time: new Date().toISOString(),
  });
}
