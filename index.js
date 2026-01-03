import axios from "axios"
import express from "express"

const app = express()

const MAP_CODE = "5485-7712-1328"
const API_URL = `https://api.fortnite.com/ecosystem/v1/islands/${MAP_CODE}/metrics/minute/peak-ccu`
const INTERVAL_MINUTES = 10

let playerCount = null;

async function fetchPlayers() {
  try {
    const res = await axios.get(API_URL, { timeout: 10000 });
    playerCount = res.data.intervals[res.data.intervals.length-1].value
  } catch (err) {  }
}

fetchPlayers()
setInterval(fetchPlayers, INTERVAL_MINUTES * 60 * 1000)

app.get('/api/players', (req, res) => {
    res.json({playerCount})
})

app.get("/ccu-monitor", (req, res) => {
    res.type("html").send(`
  <!doctype html>
  <html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Fortnite Players Monitor</title>
    <style>
      body {
        margin: 0;
        height: 100vh;
        display: grid;
        place-items: center;
        font-family: Arial, sans-serif;
        background: #0b0f19;
        color: #fff;
      }
      .wrap { text-align: center; padding: 24px; }
      .label { font-size: 28px; opacity: 0.8; letter-spacing: 2px; color: #fff }
      .count { font-size: 96px; font-weight: 800; margin-top: 12px; }
      .meta { margin-top: 18px; font-size: 16px; opacity: 0.7; }
      .error { margin-top: 10px; font-size: 16px; color: #ff6b6b; }
    </style>
  </head>
  <body>
    <div class="wrap">
      <div class="label">CURRENT PLAYERS</div>
      <div class="count" id="count">--</div>
      <div class="meta" id="meta"></div>
      <div class="error" id="error"></div>
    </div>
  
    <script>
      async function refresh() {
        try {
          const res = await fetch("/api/players");
          const data = await res.json();
  
          const countEl = document.getElementById("count");
          const metaEl = document.getElementById("meta");
          const errEl = document.getElementById("error");
  
          if (data.playerCount === null) {
            countEl.textContent = "--";
          } else {
            countEl.textContent = data.playerCount;
          }
  
          errEl.textContent = data.lastError ? ("Error: " + data.lastError) : "";
        } catch (e) {
          document.getElementById("error").textContent = "UI fetch error: " + e.message;
        }
      }
  
      refresh();
      setInterval(refresh, 5000); // UI odświeża co 5s (możesz dać 15s)
    </script>
  </body>
  </html>
    `);
  });

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {});