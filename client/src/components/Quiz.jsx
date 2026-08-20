import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getQuestionsByCategory, submitResult } from "../services/api";

const OPTION_LABELS = ["A", "B", "C", "D", "E", "F"];

export default function Quiz() {
  const { category } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // answers[i] = selected option string | null
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadQuestions() {
      try {
        const data = await getQuestionsByCategory(category);
        if (!cancelled) {
          setQuestions(data);
          setAnswers(new Array(data.length).fill(null));
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError("Couldn't load questions for this category.");
          setLoading(false);
        }
      }
    }

    loadQuestions();
    return () => {
      cancelled = true;
    };
  }, [category]);

  function selectOption(option) {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = option;
      return next;
    });
  }

  function goNext() {
    setCurrentIndex((i) => Math.min(i + 1, questions.length - 1));
  }

  function goPrevious() {
    setCurrentIndex((i) => Math.max(i - 1, 0));
  }

  async function handleSubmit() {
    if (!questions || questions.length === 0) {
      setError("No questions available to submit");
      return;
    }
    
    setSubmitting(true);
    let correct = 0;
    questions.forEach((q, i) => {
      if (q && answers[i] === q.answer) correct += 1;
    });
    const total = questions.length;
    const wrong = total - correct;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    const payload = {
      category,
      score: correct,
      total,
      correct,
      wrong,
      percentage,
    };

    try {
      await submitResult(payload);
    } catch (err) {
      // Even if saving history fails, still show the result to the user.
      console.error("Failed to save result:", err);
    } finally {
      navigate("/result", {
        state: {
          result: { ...payload, date: new Date().toISOString() },
          detail: questions.map((q, i) => ({
            question: q?.question || "Question not available",
            options: q?.options || [],
            correctAnswer: q?.answer || "N/A",
            selected: answers[i],
          })),
        },
      });
    }
  }

  if (loading) {
    return (
      <div className="screen quiz-screen">
        <p className="status-text">Loading {category} questions…</p>
      </div>
    );
  }

  if (error || questions.length === 0) {
    return (
      <div className="screen quiz-screen">
        <p className="status-text error-text">{error || "No questions found."}</p>
        <button className="btn btn-secondary" onClick={() => navigate("/")} type="button">
          Back to categories
        </button>
      </div>
    );
  }

  const current = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const isFirst = currentIndex === 0;
  const answeredCount = answers.filter((a) => a !== null).length;

  if (!current) {
    return (
      <div className="screen quiz-screen">
        <p className="status-text error-text">Error: Could not load question. Please try again.</p>
        <button className="btn btn-secondary" onClick={() => navigate("/")} type="button">
          Back to categories
        </button>
      </div>
    );
  }

  return (
    <div className="screen quiz-screen">
      <div className="quiz-topbar">
        <span className="eyebrow">{category}</span>
        <span className="quiz-progress-label">
          Question {currentIndex + 1} / {questions.length}
        </span>
      </div>

      <div className="scantron-track" aria-hidden="true">
        {questions.map((_, i) => (
          <span
            key={i}
            className={[
              "scantron-cell",
              i === currentIndex ? "is-current" : "",
              answers[i] !== null ? "is-filled" : "",
            ].join(" ")}
          />
        ))}
      </div>

      <div className="question-card">
        <h2 className="question-text">{current.question}</h2>

        <div className="options-list">
          {current.options.map((option, idx) => {
            const isSelected = answers[currentIndex] === option;
            return (
              <button
                key={option}
                type="button"
                className={`option-row ${isSelected ? "is-selected" : ""}`}
                onClick={() => selectOption(option)}
              >
                <span className={`bubble ${isSelected ? "is-filled" : ""}`}>
                  {OPTION_LABELS[idx]}
                </span>
                <span className="option-text">{option}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="quiz-footer">
        <span className="answered-count">
          {answeredCount} / {questions.length} answered
        </span>
        <div className="quiz-nav-buttons">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={goPrevious}
            disabled={isFirst}
          >
            Previous
          </button>
          {isLast ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? "Submitting…" : "Submit Quiz"}
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={goNext}>
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
