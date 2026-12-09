import OpenAI from "openai";

let cachedClient: { key: string; client: OpenAI } | null = null;

/**
 * Returns a cached OpenAI client configured for OpenRouter to reuse HTTP keep-alive
 * connections across Server Actions, or null when no valid API key is configured.
 */
export function getOpenRouterClient(): OpenAI | null {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey || apiKey.includes("your-openrouter-key")) {
    return null;
  }

  if (cachedClient && cachedClient.key === apiKey) {
    return cachedClient.client;
  }

  const client = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey,
    defaultHeaders: {
      "HTTP-Referer": "https://github.com/Samrude1/Agentic-Architect",
      "X-Title": "Agentic Architect",
    },
  });

  cachedClient = { key: apiKey, client };
  return client;
}
