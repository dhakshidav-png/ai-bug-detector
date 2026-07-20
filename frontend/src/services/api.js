// In production (Vercel), set VITE_API_URL to your deployed Render backend URL,
// e.g. https://ai-bug-detector-backend.onrender.com
// Locally, it falls back to your Java backend on localhost:8000 automatically.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const analyzeCode = async (code, language) => {
  const response = await fetch(`${BASE_URL}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code,
      language
    }),
  });
  if (!response.ok) {
    throw new Error(`Analysis failed: ${response.statusText}`);
  }
  return response.json();
};
export const generateAIFix = async (
  language,
  code,
  issue
) => {
  const response = await fetch(
    `${BASE_URL}/ai-fix`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        language,
        code,
        issue
      })
    }
  );

  if (!response.ok) {
    throw new Error(
      `AI Fix failed: ${response.statusText}`
    );
  }

  return response.json();
};
export const getHistory = async () => {
  const response = await fetch(`${BASE_URL}/history`);
  if (!response.ok) {
    throw new Error(`Failed to fetch history: ${response.statusText}`);
  }
  return response.json();
};

export const getUsage = async () => {
  const response = await fetch(`${BASE_URL}/usage`);
  if (!response.ok) {
    throw new Error(`Failed to fetch usage: ${response.statusText}`);
  }
  return response.json(); // { date, callsToday, dailyLimit, remaining, percentUsed }
};

export const loginUser = async (username, password) => {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Login failed');
  }
  return data; // { username, name, email }
};

export const registerUser = async (username, password, name, email) => {
  const response = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, name, email }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Registration failed');
  }
  return data; // { username, name, email }
};
