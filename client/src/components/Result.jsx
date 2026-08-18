import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getResults } from "../services/api";

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }) + " · " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

export default function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const { result, detail } = location.state || {};

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadHistory() {
      try {
        const data = await getResults();
        if (!cancelled) setHistory(data);
      } catch (err) {
        console.error("Failed to load history:", err);
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    }
    loadHistory();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!result) {
    return (
      <div className="screen result-screen">
        <p className="status-text">No quiz result to show yet.</p>
        <button className="btn btn-primary" onClick={() => navigate("/")} type="button">
          Take a Quiz
        </button>
      </div>
    );
  }

  const { category, correct, wrong, total, percentage } = result;

  return (
    <div className="screen result-screen">
      <div className="result-card">
        <span className="eyebrow">{category} · Quiz Result</span>
        <div className="score-ring" style={{ "--pct": percentage }}>
          <span className="score-ring-value">{percentage}%</span>
        </div>
        <p className="score-fraction">
          {correct} / {total} correct
        </p>

        <div className="score-breakdown">
          <div className="breakdown-item correct-item">
            <span className="breakdown-value">{correct}</span>
            <span className="breakdown-label">Correct</span>
          </div>
          <div className="breakdown-item wrong-item">
            <span className="breakdown-value">{wrong}</span>
            <span className="breakdown-label">Wrong</span>
          </div>
        </div>

        <div className="result-actions">
          <button className="btn btn-primary" onClick={() => navigate("/")} type="button">
            Try Again
          </button>
          {detail && (
            <button
              className="btn btn-secondary"
              onClick={() => setShowReview((s) => !s)}
              type="button"
            >
              {showReview ? "Hide Review" : "Review Answers"}
            </button>
          )}
        </div>
      </div>

      {showReview && detail && (
        <div className="review-list">
          {detail.map((item, i) => {
            const isCorrect = item.selected === item.correctAnswer;
            return (
              <div key={i} className={`review-item ${isCorrect ? "is-correct" : "is-wrong"}`}>
                <span className="review-index">{String(i + 1).padStart(2, "0")}</span>
                <div className="review-body">
                  <p className="review-question">{item.question}</p>
                  <p className="review-answer">
                    Your answer: <strong>{item.selected ?? "Skipped"}</strong>
                  </p>
                  {!isCorrect && (
                    <p className="review-answer correct-line">
                      Correct answer: <strong>{item.correctAnswer}</strong>
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="history-section">
        <span className="eyebrow">Attempt History</span>
        {historyLoading && <p className="status-text">Loading history…</p>}
        {!historyLoading && history.length === 0 && (
          <p className="status-text">No past attempts yet.</p>
        )}
        {!historyLoading && history.length > 0 && (
          <div className="history-list">
            {history.slice(0, 8).map((h) => (
              <div key={h.id} className="history-row">
                <span className="history-category">{h.category}</span>
                <span className="history-score">
                  {h.correct}/{h.total} ({h.percentage}%)
                </span>
                <span className="history-date">{formatDate(h.date)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
