const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

const QUESTIONS_FILE = path.join(__dirname, "questions.json");
const RESULTS_FILE = path.join(__dirname, "results.json");

app.use(cors());
app.use(express.json());

// ---------- Helpers ----------
function readJSON(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw || "[]");
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// ---------- Routes ----------

// GET /api/questions -> all questions (grouped categories available too)
app.get("/api/questions", (req, res) => {
  try {
    const questions = readJSON(QUESTIONS_FILE);
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: "Failed to load questions" });
  }
});

// GET /api/questions/:category -> questions filtered by category
app.get("/api/questions/:category", (req, res) => {
  try {
    const questions = readJSON(QUESTIONS_FILE);
    const category = req.params.category.toLowerCase();
    const filtered = questions.filter(
      (q) => q.category.toLowerCase() === category
    );

    if (filtered.length === 0) {
      return res.status(404).json({ error: "No questions found for this category" });
    }

    res.json(filtered);
  } catch (err) {
    res.status(500).json({ error: "Failed to load questions" });
  }
});

// POST /api/results -> save a quiz result
app.post("/api/results", (req, res) => {
  try {
    const { category, score, total, correct, wrong, percentage } = req.body;

    if (!category || total === undefined || score === undefined) {
      return res.status(400).json({ error: "Missing required result fields" });
    }

    const results = readJSON(RESULTS_FILE);

    const newResult = {
      id: results.length > 0 ? results[results.length - 1].id + 1 : 1,
      category,
      score,
      total,
      correct,
      wrong,
      percentage,
      date: new Date().toISOString(),
    };

    results.push(newResult);
    writeJSON(RESULTS_FILE, results);

    res.status(201).json(newResult);
  } catch (err) {
    res.status(500).json({ error: "Failed to save result" });
  }
});

// GET /api/results -> quiz history
app.get("/api/results", (req, res) => {
  try {
    const results = readJSON(RESULTS_FILE);
    res.json(results.slice().reverse()); // most recent first
  } catch (err) {
    res.status(500).json({ error: "Failed to load results" });
  }
});

app.listen(PORT, () => {
  console.log(`QuizPrep server running on http://localhost:${PORT}`);
});
