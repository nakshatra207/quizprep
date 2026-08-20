import { Routes, Route, Link } from "react-router-dom";
import Home from "./components/Home.jsx";
import Quiz from "./components/Quiz.jsx";
import Result from "./components/Result.jsx";
import CreateQuiz from "./components/CreateQuiz.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="app-logo">
          Quiz<span className="app-logo-accent">Prep</span>
        </Link>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreateQuiz />} />
          <Route path="/quiz/:category" element={<Quiz />} />
          <Route path="/result" element={<Result />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <span>QuizPrep — practice sheet for technical &amp; aptitude rounds</span>
      </footer>
    </div>
  );
}
