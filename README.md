# QuizPrep — Technical & Aptitude Quiz Application

Students pick a subject, answer a set of questions, and get an instant score with history of past attempts.

## Tech Stack

- **Frontend:** React + Vite + JavaScript + CSS
- **Backend:** Node.js + Express.js
- **Data:** JSON files (`questions.json`, `results.json`)
- **API:** REST

## Folder Structure

```
QuizPrep/
├── client/
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── App.css
│       ├── components/
│       │   ├── Home.jsx
│       │   ├── Quiz.jsx
│       │   └── Result.jsx
│       └── services/
│           └── api.js
├── server/
│   ├── server.js
│   ├── questions.json
│   └── results.json
├── package.json
└── README.md
```

## Features

1. Select category (DBMS, Networks, OS, Programming, Aptitude)
2. Start quiz
3. Display questions one at a time
4. Next / Previous navigation
5. Submit quiz
6. Calculate score (correct, wrong, percentage)
7. Show result + review answers + attempt history

## API Endpoints

| Method | Endpoint                     | Description                        |
|--------|-------------------------------|-------------------------------------|
| GET    | `/api/questions`              | All questions                       |
| GET    | `/api/questions/:category`    | Questions filtered by category      |
| POST   | `/api/results`                | Save a completed quiz attempt       |
| GET    | `/api/results`                | Attempt history (most recent first) |

## Getting Started

### 1. Install dependencies

From the `QuizPrep/` root:

```bash
npm run install:all
```

This installs dependencies for both `server/` and `client/`.

(If you don't want to use the root scripts, you can instead run `npm install` inside `server/` and `client/` separately.)

### 2. Run the backend

```bash
npm run server
```

Starts the Express API on **http://localhost:5000**.

### 3. Run the frontend

In a separate terminal:

```bash
npm run client
```

Starts the Vite dev server on **http://localhost:5173** (proxies `/api` requests to the backend automatically).

### Or run both together

```bash
npm run dev
```

(Requires `concurrently`, installed via `npm run install:all` at the root.)

## How It Works

- **Home** — fetches all questions, groups them by category, and lets the student pick one before starting.
- **Quiz** — fetches questions for the selected category, tracks the current question and selected answers, and supports moving forward/back before submitting.
- **Submit** — on submit, the score is calculated client-side, POSTed to `/api/results` for persistence, and the student is routed to the Result screen.
- **Result** — shows score, correct/wrong breakdown, an optional answer review, and a list of past attempts pulled from `/api/results`.

## Notes

- Data is stored in flat JSON files under `server/` — no database required.
- `results.json` starts as an empty array (`[]`) and grows with every submitted quiz.
