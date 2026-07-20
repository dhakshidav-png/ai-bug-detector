# AI Bug Detector — Java Backend (Spring Boot)

This replaces the (missing) Python backend that your existing React frontend
(`src/services/api.js`) already expects. No frontend changes are needed —
this server implements the exact same contract, on the same port.

## Endpoints

| Method | Path       | Request body                          | Response                                  |
|--------|------------|----------------------------------------|--------------------------------------------|
| POST   | `/analyze` | `{ code, language }`                   | `{ issues: [{ type, message, line }], language, lineCount }` |
| POST   | `/ai-fix`  | `{ language, code, issue }`            | `{ explanation, fixed_code }`              |
| GET    | `/history` | —                                       | `[{ id, language, lineCount, bugCount, issues, analyzedAt }]` |

`language` supports: `python`, `javascript`, `typescript`, `java`, `go`, `c`
(same set the frontend's language dropdown offers).

## Project layout

```
src/main/java/com/bugdetector/backend/
  BackendApplication.java      # main() entry point
  config/CorsConfig.java       # allows the Vite dev server to call this API
  controller/                  # REST endpoints
  model/                       # request/response DTOs
  rules/                       # Java port of analysisEngine.js's buildRules()
  service/
    AnalysisService.java       # runs regex rules against submitted code
    FixService.java            # produces explanation + fixed_code per issue
    HistoryService.java        # in-memory history (swap for JPA if you want persistence)
```

The detection rules in `rules/RuleEngine.java` are a line-for-line port of the
`buildRules(lang)` function from your frontend's
`src/services/analysisEngine.js`, so the backend catches the same bug
categories (bare `except:`, hardcoded credentials, `eval()`, empty catch
blocks, unsafe `strcpy`, etc.) independent of the client-side JS engine.

## Running it

Requires JDK 17+ and Maven.

```bash
cd backend
mvn spring-boot:run
```

or build a jar and run it directly:

```bash
mvn clean package
java -jar target/backend-1.0.0.jar
```

It starts on **port 8000**, matching `BASE_URL` in your frontend's
`src/services/api.js` — just run the frontend (`npm run dev`) and it will
talk to this backend with zero changes.

## Real AI-generated fixes (Claude API)

`/ai-fix` now calls the **real Anthropic Claude API** via
`AnthropicAiService.java` (uses `java.net.http.HttpClient`, no extra
dependency needed beyond Jackson, which is already included).

**To enable it:**

1. Get an API key from https://console.anthropic.com
2. Set it as an environment variable before starting the backend:

   ```powershell
   # PowerShell (same terminal you run mvn spring-boot:run in)
   $env:ANTHROPIC_API_KEY = "sk-ant-your-key-here"
   mvn spring-boot:run
   ```

   ```bash
   # macOS/Linux
   export ANTHROPIC_API_KEY="sk-ant-your-key-here"
   mvn spring-boot:run
   ```

3. That's it — `FixService` automatically detects the key and calls Claude
   for a real explanation + fixed code.

**If the key isn't set**, or the API call fails for any reason (network
issue, rate limit, etc.), `FixService` automatically falls back to the
deterministic rule-based fix — the endpoint never errors out, it just won't
be AI-generated in that case.

Model used: `claude-sonnet-4-6` (configurable via `anthropic.model` in
`application.properties`).

## Persisting history across restarts

`HistoryService` currently keeps history in memory (it resets on restart).
To persist it, add `spring-boot-starter-data-jpa` + an H2/Postgres driver to
`pom.xml`, turn `HistoryEntry` into an `@Entity`, and replace
`HistoryService`'s internal list with a `JpaRepository`.
