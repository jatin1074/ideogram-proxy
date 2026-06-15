const http = require("http");
const https = require("https");

const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
  // CORS headers on every response
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "*");

  if (req.method === "OPTIONS") { res.writeHead(200); res.end(); return; }
  if (req.method !== "POST") { res.writeHead(404); res.end("Not found"); return; }

  let body = "";
  req.on("data", chunk => body += chunk);
  req.on("end", () => {
    const apiKey = req.headers["api-key"] || req.headers["Api-Key"];
    const options = {
      hostname: "api.ideogram.ai",
      path: "/generate",
      method: "POST",
      headers: { "Api-Key": apiKey, "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) }
    };
    const proxy = https.request(options, r => {
      let data = "";
      r.on("data", c => data += c);
      r.on("end", () => { res.writeHead(r.statusCode, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }); res.end(data); });
    });
    proxy.on("error", e => { res.writeHead(500); res.end(JSON.stringify({ error: e.message })); });
    proxy.write(body);
    proxy.end();
  });
}).listen(PORT, () => console.log("Proxy running on port " + PORT));
