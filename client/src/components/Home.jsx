import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllQuestions } from "../services/api";

const CATEGORY_META = {
  DBMS: { code: "DB", note: "Keys, normalization, SQL, transactions" },
  Networks: { code: "NW", note: "Protocols, OSI layers, addressing" },
  OS: { code: "OS", note: "Scheduling, memory, processes, deadlock" },
  Programming: { code: "PR", note: "Data structures, complexity, OOP" },
  Aptitude: { code: "AP", note: "Speed, ratios, series, logic" },
};

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const questions = await getAllQuestions();
        const counts = {};
        questions.forEach((q) => {
          counts[q.category] = (counts[q.category] || 0) + 1;
        });
        if (!cancelled) {
          // Sort categories alphabetically for consistent ordering
          const sorted = Object.entries(counts).sort(([a], [b]) => a.localeCompare(b));
          setCategories(sorted);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError("Could not reach the server. Check that the backend is running.");
          setLoading(false);
        }
      }
    }

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleStart() {
    if (!selected) return;
    navigate(`/quiz/${encodeURIComponent(selected)}`);
  }

  return (
    <div className="screen home-screen">
      <div className="sheet-header">
        <span className="eyebrow">QuizPrep · Answer Sheet</span>
        <h1 className="brand-title">
          Select a subject<span className="cursor-blink">_</span>
        </h1>
        <p className="brand-sub">
          Pick one category below, then fill in your answer sheet question by question.
        </p>
      </div>

      <button className="create-quiz-link" type="button" onClick={() => navigate("/create")}>
        <span className="create-quiz-icon" aria-hidden="true">+</span>
        <span>
          <strong>Create your own quiz</strong>
          <small>Add custom MCQ questions to the question bank</small>
        </span>
      </button>

      {loading && <p className="status-text">Loading categories…</p>}
      {error && <p className="status-text error-text">{error}</p>}

      {!loading && !error && categories.length === 0 && (
        <p className="status-text">No categories available. Please check if the server is running.</p>
      )}

      {!loading && !error && categories.length > 0 && (
        <>
          <div className="category-grid">
            {categories.map(([name, count]) => {
              const meta = CATEGORY_META[name] || { code: name.slice(0, 2).toUpperCase(), note: "Mixed questions" };
              const isActive = selected === name;
              return (
                <button
                  key={name}
                  className={`category-card ${isActive ? "is-selected" : ""}`}
                  onClick={() => setSelected(name)}
                  type="button"
                >
                  <span className="category-code">{meta.code}</span>
                  <span className="category-name">{name}</span>
                  <span className="category-note">{meta.note}</span>
                  <span className="category-count">{count} questions</span>
                  <span className="category-bubble" aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <button
            className="btn btn-primary btn-start"
            disabled={!selected}
            onClick={handleStart}
            type="button"
          >
            {selected ? `Start ${selected} Quiz` : "Choose a category to begin"}
          </button>
        </>
      )}
    </div>
  );
}
