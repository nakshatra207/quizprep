const BASE_URL = "/api";

async function handleResponse(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return res.json();
}

// GET /api/questions -> all questions
export async function getAllQuestions() {
  const res = await fetch(`${BASE_URL}/questions`);
  return handleResponse(res);
}

// GET /api/questions/:category -> questions for one category
export async function getQuestionsByCategory(category) {
  const res = await fetch(`${BASE_URL}/questions/${encodeURIComponent(category)}`);
  return handleResponse(res);
}

// POST /api/quizzes -> save a new MCQ quiz
export async function createQuiz(quiz) {
  const res = await fetch(`${BASE_URL}/quizzes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(quiz),
  });
  return handleResponse(res);
}

// POST /api/results -> save a completed quiz attempt
export async function submitResult(result) {
  const res = await fetch(`${BASE_URL}/results`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(result),
  });
  return handleResponse(res);
}

// GET /api/results -> past quiz history
export async function getResults() {
  const res = await fetch(`${BASE_URL}/results`);
  return handleResponse(res);
}
