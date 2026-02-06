const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = 3000;

// Store connected frontend clients
let clients = [];

app.use(bodyParser.json());

// Serve the frontend HTML file
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Endpoint for the Frontend to listen for updates (SSE)
app.get("/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // Add this client to the list
  clients.push(res);

  // Remove client when they close the tab
  req.on("close", () => {
    clients = clients.filter((client) => client !== res);
  });
});

// WEBHOOK ENDPOINT (Receives data from DevRev)
app.post("/webhook", (req, res) => {
  const body = req.body;

  // 1. Handle Verification
  if (body.type === "verify" && body.verify) {
    console.log("✅ Verified!");
    return res.status(200).json({ challenge: body.verify.challenge });
  }

  // 2. Send the data to the Frontend
  console.log("📩 Sending data to frontend...");

  // Broadcast to all connected browser tabs
  clients.forEach((client) => {
    client.write(`data: ${JSON.stringify(body)}\n\n`);
  });

  res.status(200).send("OK");
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
