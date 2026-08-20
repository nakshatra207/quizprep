import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createQuiz } from "../services/api";

const MAX_QUESTIONS = 30;

const emptyDraft = {
  question: "",
  options: ["", "", "", ""],
  answerIndex: "0",
};

export default function CreateQuiz() {
  const navigate = useNavigate();
  const [category, setCategory] = useState("");
  const [draft, setDraft] = useState(emptyDraft);
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateOption(index, value) {
    setDraft((current) => ({
      ...current,
      options: current.options.map((option, optionIndex) =>
        optionIndex === index ? value : option
      ),
    }));
  }

  function addQuestion(event) {
    event.preventDefault();
    if (questions.length >= MAX_QUESTIONS) {
      setError(`A quiz can contain at most ${MAX_QUESTIONS} questions.`);
      return;
    }

    const question = draft.question.trim();
    const options = draft.options.map((option) => option.trim());
    const answer = options[Number(draft.answerIndex)];

    if (!question || options.some((option) => !option)) {
      setError("Enter a question and all four options first.");
      return;
    }
    if (new Set(options).size !== options.length) {
      setError("Each option must be different.");
      return;
    }

    setQuestions((current) => [...current, { question, options, answer }]);
    setDraft(emptyDraft);
    setError("");
  }

  function removeQuestion(index) {
    setQuestions((current) => current.filter((_, questionIndex) => questionIndex !== index));
  }

  async function saveQuiz(event) {
    event.preventDefault();
    if (!category.trim()) {
      setError("Give your quiz a name before saving it.");
      return;
    }
    if (questions.length === 0 || questions.length > MAX_QUESTIONS) {
      setError(`Add at least one question and no more than ${MAX_QUESTIONS} questions.`);
      return;
    }

    setSaving(true);
    setError("");
    try {
      await createQuiz({ category: category.trim(), questions });
      navigate("/");
    } catch (err) {
      setError(err.message || "Could not save this quiz.");
      setSaving(false);
    }
  }

  return (
    <div className="screen create-screen">
      <div className="create-header">
        <Link to="/" className="back-link">Back to quizzes</Link>
        <span className="eyebrow">QuizPrep · Quiz Builder</span>
        <h1 className="brand-title">Create a quiz<span className="cursor-blink">_</span></h1>
        <p className="brand-sub">Build a custom MCQ quiz and save it to your question bank.</p>
      </div>

      <form className="builder-form" onSubmit={addQuestion}>
        <label className="field-label" htmlFor="quiz-name">Quiz name</label>
        <input
          id="quiz-name"
          className="text-input"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          placeholder="e.g. JavaScript Basics"
          maxLength={60}
        />

        <div className="builder-divider" />
        <div className="builder-section-heading">
          <span className="eyebrow">New question</span>
          <span className="question-count">{questions.length} / {MAX_QUESTIONS} added</span>
        </div>

        <label className="field-label" htmlFor="question-text">Question</label>
        <textarea
          id="question-text"
          className="text-input question-input"
          value={draft.question}
          onChange={(event) => setDraft((current) => ({ ...current, question: event.target.value }))}
          placeholder="Write your question"
          rows="3"
        />

        <div className="option-editor">
          {draft.options.map((option, index) => (
            <label className="option-field" key={index}>
              <span className="option-letter">{String.fromCharCode(65 + index)}</span>
              <input
                className="text-input"
                value={option}
                onChange={(event) => updateOption(index, event.target.value)}
                placeholder={`Option ${String.fromCharCode(65 + index)}`}
              />
            </label>
          ))}
        </div>

        <label className="field-label" htmlFor="correct-answer">Correct answer</label>
        <select
          id="correct-answer"
          className="text-input select-input"
          value={draft.answerIndex}
          onChange={(event) => setDraft((current) => ({ ...current, answerIndex: event.target.value }))}
        >
          {draft.options.map((_, index) => (
            <option value={index} key={index}>Option {String.fromCharCode(65 + index)}</option>
          ))}
        </select>

        {error && <p className="status-text error-text">{error}</p>}
        <button
          className="btn btn-secondary"
          type="submit"
          disabled={questions.length >= MAX_QUESTIONS}
        >
          {questions.length >= MAX_QUESTIONS ? "Question Limit Reached" : "Add Question"}
        </button>
      </form>

      {questions.length > 0 && (
        <section className="draft-list" aria-label="Questions added to quiz">
          <div className="builder-section-heading">
            <span className="eyebrow">Quiz questions</span>
            <span className="question-count">{questions.length} / {MAX_QUESTIONS} total</span>
          </div>
          {questions.map((item, index) => (
            <article className="draft-question" key={`${item.question}-${index}`}>
              <div className="draft-question-topline">
                <span className="question-number">{String(index + 1).padStart(2, "0")}</span>
                <button className="remove-question" type="button" onClick={() => removeQuestion(index)}>
                  Remove
                </button>
              </div>
              <h2>{item.question}</h2>
              <p>Answer: <strong>{item.answer}</strong></p>
            </article>
          ))}
            <p className="question-limit-note">
              You can save now or add up to {MAX_QUESTIONS - questions.length} more question{MAX_QUESTIONS - questions.length === 1 ? "" : "s"}.
            </p>
          <button
            className="btn btn-primary btn-start"
            type="button"
            onClick={saveQuiz}
            disabled={saving}
          >
            {saving ? "Saving Quiz..." : `Save ${category.trim() || "Quiz"}`}
          </button>
        </section>
      )}
    </div>
  );
}
