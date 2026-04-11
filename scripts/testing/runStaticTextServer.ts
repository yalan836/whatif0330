import http from "http";

const port = Number(process.env.CALIBRATION_PORT || 3301);

const server = http.createServer((req, res) => {
  if (req.method !== "POST" || req.url !== "/api/ai/text") {
    res.statusCode = 404;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Not found" }));
    return;
  }

  let body = "";
  req.on("data", (chunk) => {
    body += chunk.toString();
  });
  req.on("end", () => {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        narrative: "static benchmark ok",
        options: ["continue", "stop"],
        inputTokens: 12,
        outputTokens: 8,
        receivedBytes: body.length,
      })
    );
  });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Static benchmark server listening at http://127.0.0.1:${port}`);
});
