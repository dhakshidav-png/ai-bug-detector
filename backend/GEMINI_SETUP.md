# Getting a free Gemini API key

Gemini has a genuinely free tier (no credit card, no expiration) — unlike
Anthropic's one-time trial credit. This is the easiest way to enable real
AI-generated fixes in this project at zero cost.

## 1. Get your key

1. Go to https://aistudio.google.com/apikey (Google AI Studio)
2. Sign in with a Google account
3. Click **Create API key**
4. Copy the key (starts with `AIza...`)

No credit card is required for this step.

## 2. Set it before starting the backend

**PowerShell (Windows):**
```powershell
$env:GEMINI_API_KEY = "AIzaPasteYourKeyHere"
```

**macOS/Linux:**
```bash
export GEMINI_API_KEY="AIzaPasteYourKeyHere"
```

Then start the backend as usual (`mvn spring-boot:run`) in that same
terminal window.

## 3. That's it

`FixService` automatically detects `GEMINI_API_KEY` and uses it — no code
changes needed. It's tried *before* Anthropic, so if both keys happen to be
set, Gemini (the free one) is used first.

## What you get on the free tier

| Model               | Free limit (roughly)        |
|---------------------|------------------------------|
| gemini-2.5-flash    | ~1,500 requests/day, 1M tokens/min |
| gemini-2.5-flash-lite | similar, slightly higher RPM |
| gemini-2.5-pro      | much more limited (~50/day) |

This project defaults to `gemini-2.5-flash` (set via `gemini.model` in
`application.properties`) — plenty for a demo/learning project.

**One thing to know:** Google's terms allow free-tier prompts to be used to
improve their models (paid tier and Vertex AI don't have this). Fine for
sample/test code, not ideal for sensitive/proprietary code.

## Rate limits

If you hit the daily/per-minute limit, Gemini returns an error and this
project automatically falls back to Anthropic (if configured) or the
rule-based fix — nothing crashes, you just stop getting AI-generated
results until the limit resets (midnight Pacific time for the daily cap).
