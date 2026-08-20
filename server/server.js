const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

const QUESTIONS_FILE = path.join(__dirname, "questions.json");
const RESULTS_FILE = path.join(__dirname, "results.json");
const MAX_QUIZ_QUESTIONS = 30;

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
    if (!Array.isArray(questions)) {
      return res.status(500).json({ error: "Invalid questions data format" });
    }
    res.json(questions);
  } catch (err) {
    console.error("Error loading questions:", err);
    res.status(500).json({ error: "Failed to load questions" });
  }
});

// POST /api/quizzes -> add a new MCQ quiz to the question bank
app.post("/api/quizzes", (req, res) => {
  try {
    const { category, questions } = req.body;

    if (!category || typeof category !== "string" || !category.trim()) {
      return res.status(400).json({ error: "Quiz name is required" });
    }
    if (!Array.isArray(questions) || questions.length === 0 || questions.length > MAX_QUIZ_QUESTIONS) {
      return res.status(400).json({
        error: `A quiz must contain at least one and no more than ${MAX_QUIZ_QUESTIONS} questions`,
      });
    }

    const cleanedQuestions = questions.map((question) => ({
      question: typeof question.question === "string" ? question.question.trim() : "",
      options: Array.isArray(question.options)
        ? question.options.map((option) => (typeof option === "string" ? option.trim() : ""))
        : [],
      answer: typeof question.answer === "string" ? question.answer.trim() : "",
    }));

    const invalidQuestion = cleanedQuestions.find(
      (question) =>
        !question.question ||
        question.options.length !== 4 ||
        question.options.some((option) => !option) ||
        new Set(question.options).size !== question.options.length ||
        !question.options.includes(question.answer)
    );

    if (invalidQuestion) {
      return res.status(400).json({
        error: "Each question needs text, four unique options, and a matching correct answer",
      });
    }

    const questionBank = readJSON(QUESTIONS_FILE);
    if (!Array.isArray(questionBank)) {
      return res.status(500).json({ error: "Invalid questions data format" });
    }

    const nextId = questionBank.reduce((maxId, question) => Math.max(maxId, question.id || 0), 0) + 1;
    const newQuestions = cleanedQuestions.map((question, index) => ({
      id: nextId + index,
      type: "mcq",
      category: category.trim(),
      ...question,
    }));

    writeJSON(QUESTIONS_FILE, [...questionBank, ...newQuestions]);
    res.status(201).json({ category: category.trim(), questions: newQuestions });
  } catch (err) {
    console.error("Error creating quiz:", err);
    res.status(500).json({ error: "Failed to create quiz" });
  }
});

// GET /api/questions/:category -> questions filtered by category
app.get("/api/questions/:category", (req, res) => {
  try {
    const questions = readJSON(QUESTIONS_FILE);
    if (!Array.isArray(questions)) {
      return res.status(500).json({ error: "Invalid questions data format" });
    }
    
    const category = req.params.category.trim().toLowerCase();
    if (!category) {
      return res.status(400).json({ error: "Category parameter cannot be empty" });
    }
    
    const filtered = questions.filter(
      (q) => q && q.category && q.category.toLowerCase() === category
    );

    if (filtered.length === 0) {
      return res.status(404).json({ error: "No questions found for this category" });
    }

    res.json(filtered);
  } catch (err) {
    console.error("Error loading questions by category:", err);
    res.status(500).json({ error: "Failed to load questions" });
  }
});

// POST /api/results -> save a quiz result
app.post("/api/results", (req, res) => {
  try {
    const { category, score, total, correct, wrong, percentage } = req.body;

    // Validate required fields
    if (!category || typeof category !== "string" || !category.trim()) {
      return res.status(400).json({ error: "Invalid or missing category" });
    }
    if (total === undefined || typeof total !== "number" || total < 0) {
      return res.status(400).json({ error: "Invalid or missing total" });
    }
    if (score === undefined || typeof score !== "number" || score < 0) {
      return res.status(400).json({ error: "Invalid or missing score" });
    }
    if (score > total) {
      return res.status(400).json({ error: "Score cannot exceed total" });
    }

    const results = readJSON(RESULTS_FILE);
    if (!Array.isArray(results)) {
      return res.status(500).json({ error: "Invalid results data format" });
    }

    const newResult = {
      id: results.length > 0 ? results[results.length - 1].id + 1 : 1,
      category: category.trim(),
      score,
      total,
      correct: correct ?? score,
      wrong: wrong ?? (total - score),
      percentage: percentage ?? Math.round((score / total) * 100),
      date: new Date().toISOString(),
    };

    results.push(newResult);
    writeJSON(RESULTS_FILE, results);

    res.status(201).json(newResult);
  } catch (err) {
    console.error("Error saving result:", err);
    res.status(500).json({ error: "Failed to save result" });
  }
});

// GET /api/results -> quiz history
app.get("/api/results", (req, res) => {
  try {
    const results = readJSON(RESULTS_FILE);
    if (!Array.isArray(results)) {
      return res.status(500).json({ error: "Invalid results data format" });
    }
    res.json(results.slice().reverse()); // most recent first
  } catch (err) {
    console.error("Error loading results:", err);
    res.status(500).json({ error: "Failed to load results" });
  }
});

app.listen(PORT, () => {
  console.log(`QuizPrep server running on http://localhost:${PORT}`);
});
