import { createServer } from "node:http";
import contactHandler from "../api/contact.js";

// Minimal local stand-in for Vercel's serverless runtime, used only to
// exercise api/*.js handlers during `npm run dev` without needing a
// Vercel account/login (vercel dev requires `vercel link`, which requires
// an interactive `vercel login`). Not a production server.

const ROUTES = {
  "/api/contact": contactHandler,
};

const PORT = process.env.DEV_API_PORT || 3001;

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function withVercelStyleResponse(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (body) => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(body));
  };
  return res;
}

const server = createServer(async (req, res) => {
  withVercelStyleResponse(res);
  const handler = ROUTES[req.url];
  if (!handler) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  try {
    req.body = await readJsonBody(req);
  } catch {
    res.status(400).json({ error: "Invalid JSON body" });
    return;
  }

  try {
    await handler(req, res);
  } catch (err) {
    console.error(`Unhandled error in ${req.url}:`, err);
    if (!res.headersSent) res.status(500).json({ error: "Internal error" });
  }
});

server.listen(PORT, () => {
  console.log(`[dev-api] listening on http://localhost:${PORT}`);
  console.log(`[dev-api] routes: ${Object.keys(ROUTES).join(", ")}`);
});
