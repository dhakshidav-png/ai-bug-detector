# AI Bug Detector — Java + React (VS Code workspace)

A Java (Spring Boot) backend + React (Vite) frontend, set up as one VS Code
workspace.

```
ai-bug-detector/
  backend/     Spring Boot API — Java 17, Maven (see backend/README.md)
  frontend/    React/Vite app (unchanged, already points at the Java backend)
  .vscode/     launch configs + recommended extensions
```

## First time setup in VS Code

1. **Open this folder** in VS Code (`File > Open Folder... > ai-bug-detector`).
2. VS Code will prompt to install the recommended extensions
   (Java Extension Pack, Spring Boot Extension Pack, Maven for Java). Click
   **Install All**.
3. Install frontend dependencies once:
   ```bash
   cd frontend
   npm install
   ```

## Running

**Easiest:** press `F5` (or the Run/Debug panel) and pick **"Run Backend + Frontend"**
— it starts the Spring Boot API and the Vite dev server together.

**Or manually, in two terminals:**

```bash
# Terminal 1 — backend (port 8000)
cd backend
mvn spring-boot:run

# Terminal 2 — frontend (port 5173)
cd frontend
npm run dev
```

Then open http://localhost:5173 — the app talks to the Java backend
automatically, no config changes needed.

## Backend details

See [`backend/README.md`](backend/README.md) for the API contract, the
rule-engine that ports your original `analysisEngine.js` logic to Java, and
how to plug in real AI-generated fixes later.
