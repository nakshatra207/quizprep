# QuizPrep

QuizPrep is a full-stack quiz application for technical and aptitude practice. Users can take ready-made quizzes, create their own MCQ quizzes, review answers, and track previous attempts.

## Features

- Browse quizzes by category: DBMS, Networks, OS, Programming, and Aptitude
- Answer multiple-choice questions one at a time
- Move backward and forward without losing selected answers
- Submit a quiz and view percentage, correct answers, wrong answers, and review details
- View recent attempt history
- Create a custom quiz with a name and any number of four-option MCQs
- Validate question text, unique options, and the correct answer before saving
- Store questions and results in local JSON files without a database

## Tech Stack

- **Frontend:** React 18, React Router, Vite, JavaScript, CSS
- **Backend:** Node.js, Express, CORS
- **Storage:** JSON files in `server/`

## Project Structure

```text
QuizPrep/
├── client/
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── main.jsx
│       ├── components/
│       │   ├── CreateQuiz.jsx
│       │   ├── Home.jsx
│       │   ├── Quiz.jsx
│       │   └── Result.jsx
│       └── services/api.js
├── server/
│   ├── questions.json
│   ├── results.json
│   └── server.js
├── package.json
└── README.md
```

## Getting Started

### Install dependencies

From the project root:

```bash
npm run install:all
```

### Run the application

The easiest way to start the complete project is:

```bash
./run.sh
```

The script installs dependencies when needed, starts both servers, and stops them together when you press `Ctrl+C`. If a requested port is already occupied, it automatically selects the next available port and keeps the frontend proxy pointed at the matching API port.

You can choose starting ports yourself when needed:

```bash
API_PORT=5001 FRONTEND_PORT=5175 ./run.sh
```

You can also run both services through the npm script:

Run both the API and frontend together:

```bash
npm run dev
```

Or run them separately:

```bash
# Terminal 1
npm run server

# Terminal 2
npm run client
```

Default URLs:

- Frontend: http://localhost:5173
- API: http://localhost:5000

If port `5000` is already occupied, start the backend on another port and point Vite to it:

```bash
PORT=5001 npm run server
API_PROXY_TARGET=http://localhost:5001 npm run client
```

## Create A Quiz

Open `/create` from the home screen or visit:

```text
http://localhost:5173/create
```

Enter a quiz name, add one or more questions, provide four unique options for each, select the correct answer, and save the quiz. New questions are appended to `server/questions.json` and immediately become available on the home screen. The builder and API support any quiz size from 1 to 30 questions.

## Question Format

Questions are stored as MCQs in `server/questions.json`:

```json
{
	"id": 41,
	"type": "mcq",
	"category": "JavaScript Basics",
	"question": "Which keyword declares a block-scoped variable?",
	"options": ["var", "let", "def", "static"],
	"answer": "let"
}
```

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/questions` | Return all questions |
| `GET` | `/api/questions/:category` | Return questions for one category |
| `POST` | `/api/quizzes` | Validate and save a new MCQ quiz |
| `POST` | `/api/results` | Save a completed quiz result |
| `GET` | `/api/results` | Return recent quiz attempts |

Example request for creating a quiz:

```json
{
	"category": "JavaScript Basics",
	"questions": [
		{
			"question": "Which keyword declares a block-scoped variable?",
			"options": ["var", "let", "def", "static"],
			"answer": "let"
		}
	]
}
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run install:all` | Install client and server dependencies |
| `npm run dev` | Run backend and frontend together |
| `npm run server` | Start the Express API |
| `npm run client` | Start the Vite development server |
| `npm run build --prefix client` | Create a production frontend build |

## Data Storage

This project uses flat files for simple local development:

- `server/questions.json` stores the question bank
- `server/results.json` stores submitted quiz attempts

There is no database setup required. For production use, replace the JSON helpers in `server/server.js` with a persistent database or hosted storage service.
