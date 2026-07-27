# StudyFlow AI - Interactive Study Assistant

StudyFlow AI is a modern full-stack web application designed to help users master any topic through interactive, active-recall study aids. By pasting textbooks, lecture notes, or specifying a topic, the application leverages an LLM to generate structured flashcards and interactive quizzes.

## Project Overview

Unlike standard chat-based study bots, StudyFlow AI processes notes to generate structured, interactive UI modules:
- **Interactive Flashcards**: 3D flipping animations, status trackers (Known vs. Review), and standard keyboard shortcut bindings for rapid studying.
- **Practice Quizzes**: Multiple-choice testing with instant correctness feedback (color highlights), score calculation, incorrect answers review, and a targeted "Retest Incorrect" mechanic.
- **Session Progress Dashboard**: Visual analytics documenting overall cards mastered and quiz accuracy rates.
- **State Persistence**: Sessions are saved locally to `localStorage` to resume learning anytime.
- **Robust Error Tolerant API**: Secure environment variables on the backend, structural schema validations, client-side timeouts, and automatic prompt-feedback model retries.

---

## Architecture Explanation

The project utilizes a decoupled client-server architecture built on modern ES modules.

```mermaid
graph TD
    A[React Frontend] -->|1. POST Notes / Topic| B[Express Backend]
    B -->|2. Formats Prompt & Schema| C[Gemini AI API]
    C -->|3. Generates Structured JSON| B
    B -->|4. Validates JSON & Schema| B
    B -->|Yes - 5. Send JSON response| A
    B -->|No - Retry with correction hint| C
    A -->|6. Render Interactive UI| D[Flashcards & Quiz]
    A -->|7. Persists Session| E[localStorage]
```

### Components Detail
1. **Frontend Client (Vite + React)**:
   - Uses functional components and custom React hooks (e.g. `useLocalStorage`) for state control.
   - Tailored styling using Tailwind CSS v3 for smooth dark mode transitions, glassmorphic cards, and 3D card flips.
   - Custom `api.js` service featuring an Axios client wrapper that integrates an `AbortController` (cancelling stale requests) and `retryRequest` exponential backoff wrappers.
2. **Backend Server (Node.js + Express)**:
   - Formulates structured prompt contexts utilizing standard instructional guidelines.
   - Invokes the **Gemini 1.5 Flash** model utilizing the `@google/generative-ai` SDK.
   - Enforces structural compliance by providing Gemini's generation config with a strict JSON `responseSchema`.
   - Incorporates a server-side retry loop (up to 3 times) that feeds validation errors back to the model as context constraints if parsing ever fails.

---

## Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.x or later recommended)
- [NPM](https://www.npmjs.com/) (v9.x or later)

### Environment Variables
To connect the backend to the Google Gemini API, you must configure a Gemini API key.

1. Obtain an API key from [Google AI Studio](https://aistudio.google.com/).
2. Create a `.env` file inside the root folder based on the template:
   ```env
   PORT=5000
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

### Installation

Clone or download this repository and run the following command in the root folder to install dependencies for both the React frontend and Express backend:

```bash
npm install
```

---

## Running the Application

### Running Frontend and Backend Concurrently (Recommended)
You can start both servers simultaneously with a single command from the project root:

```bash
npm run dev
```
- The **Frontend** will be hosted at: [http://localhost:5173](http://localhost:5173)
- The **Backend API** will run at: [http://localhost:5000](http://localhost:5000)

### Running Separately (Alternative)
If you prefer running them in separate terminal instances:

* **To start the Express Backend:**
  ```bash
  npm run server
  ```

* **To start the React Frontend (Vite):**
  ```bash
  npm run vite
  ```

---

## Key Modules and Structure

- `server/index.js`: Backend entry point, server middleware, and routes registration.
- `server/routes/generate.js`: Endpoint for calling Gemini API, schema validation, and retry logic.
- `server/prompts/studyPrompt.js`: System prompt guidelines and structural schemas.
- `src/utils/parser.js`: Strict validation functions (`parseAIResponse()`, `validateJSON()`, `validateSchema()`).
- `src/services/api.js`: Axios request handlers, retry client, and abort state.
- `src/hooks/useLocalStorage.js`: State persistence engine.
- `src/components/`: Modular interactive UI components:
  - `Navbar.jsx`: Theme controller and reset trigger.
  - `TextInput.jsx`: Core copy-paste workspace and template presets.
  - `Flashcards.jsx`: Flipping, known/unknown tracking, key handlers.
  - `Quiz.jsx`: MCQ test engine, retester, score summaries.
  - `ProgressTracker.jsx`: Visual dashboard analytics.
  - `Loading.jsx`, `ErrorState.jsx`, `EmptyState.jsx`: Layout states.

---

## Development Metrics and Details

### AI Model Used
- **Google Gemini 3.5 Flash**: Chosen for its fast generation speeds, native JSON schema enforcement, and reliable structural adherence.

### AI Tools Used During Development
- **Antigravity AI (Gemini 3.5 Flash)**: Assistant used for generating layout frameworks, structuring components, configuring Tailwind CSS, writing validation checks, and drafting documentation.

### Known Limitations
- The application requires a stable internet connection to communicate with Google's LLM APIs.
- The generated material quality is proportional to the detail of the inputted study notes. Very short text (<20 characters) will trigger a warning.

### Time Spent
Total Development Time: **~4.5 Hours**
- Scaffolding, configuration, and Tailwind setup: ~45 mins
- Backend design, routing, and Gemini API integration: ~1 hour
- Data parsing utilities, schemas, and unit test suites: ~45 mins
- Core frontend component implementation (Flashcards/Quiz/Progress): ~1.5 hours
- Integration, style polishing, testing race conditions: ~30 mins
