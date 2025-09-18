// backend/server.js
const path = require('path');
// Import packages
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const fetch = require("node-fetch"); // node-fetch@2
const { Pool } = require("pg");

// Initialize express app
const app = express();
app.use(cors());
app.use(express.json());

// serve the frontend static files
app.use(express.static(path.join(__dirname, 'public')));


// Config (make sure these are in backend/.env)
const PORT = process.env.PORT || 4000;
const OPENWEATHER_KEY = process.env.OPENWEATHER_KEY || "";
const DATABASE_URL = process.env.DATABASE_URL || ""; // e.g. postgres://postgres:password@localhost:5432/miniworflow

// Postgres pool
const pool = new Pool({
  connectionString: DATABASE_URL,
});

// Simple health route (useful to confirm server is running)
app.get("/_health",  (req, res) => res.send("ok")); 

// Helper: save run to Postgres
async function saveRun({ prompt, action, ai_response, api_response, final_result }) {
  const sql = `INSERT INTO runs (prompt, action, ai_response, api_response, final_result)
               VALUES ($1,$2,$3,$4,$5)`;
  await pool.query(sql, [prompt, action, ai_response, api_response, final_result]);
}

// Weather API
async function getWeather(location = "Delhi") {
  if (!OPENWEATHER_KEY) return "Sunny in Delhi, 32°C (mock)";
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&units=metric&appid=${OPENWEATHER_KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.cod !== 200) {
    return `Error fetching weather: ${data.message || data.cod}`;
  }
  return `${data.weather?.[0]?.description || "clear"} in ${data.name}, ${Math.round(data.main.temp)}°C`;
}

// Workflow endpoint
app.post("/run-workflow", async (req, res) => {
  try {
    const { prompt = "", action = "weather", location = "Delhi" } = req.body;

    // AI (mock)
    const ai_response = prompt ? `AI says: ${prompt}` : "It's a great day!";

    // Third-party API
    let api_response = "";
    if (action === "weather") {
      api_response = await getWeather(location);
    } else if (action === "github") {
      api_response = "Top trending repo: example-repo (mock)";
    } else if (action === "news") {
      api_response = "Top headline: Example news (mock)";
    } else {
      api_response = "No API selected";
    }

    const final_result = `${ai_response} | ${api_response}`;

    // Save to DB
    await saveRun({ prompt, action, ai_response, api_response, final_result });

    // Return combined result
    res.json({ ai_response, api_response, final_result });
  } catch (err) {
    console.error("Error in /run-workflow:", err && err.stack ? err.stack : err);
    res.status(500).json({ error: "Server error" });
  }
});

// History endpoint
app.get("/history", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, prompt, action, ai_response, api_response, final_result, created_at
       FROM runs ORDER BY created_at DESC LIMIT 10`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error in /history:", err && err.stack ? err.stack : err);
    res.status(500).json({ error: "DB error" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
console.log("DATABASE_URL =", process.env.DATABASE_URL);

