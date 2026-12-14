"use server";

import { getOpenRouterClient } from "@/lib/openrouter";
import { writeProjectFileToDisk } from "@/app/actions/codegen";

export interface EnvVariableSpec {
  key: string;
  description: string;
  sampleValue: string;
  whereToGet: string;
  required: boolean;
}

export interface TechStackProfile {
  tier: "lightweight" | "standard" | "heavy";
  tierLabel: string;
  database: {
    needed: boolean;
    type: "none" | "sqlite" | "postgresql";
    reason: string;
  };
  envVariables: EnvVariableSpec[];
  envExampleContent: string;
  summary: string;
  guidance: string;
}

/**
 * Deterministic, intelligent rule engine for technology stack and environment variable inference.
 */
function inferFallbackTechStack(prompt: string, _architectureJson?: string): TechStackProfile {
  const p = prompt.toLowerCase();

  // Keyword categorization
  const isLightweightGameOrTool =
    p.includes("peli") ||
    p.includes("game") ||
    p.includes("laskin") ||
    p.includes("calculator") ||
    p.includes("muunnin") ||
    p.includes("converter") ||
    p.includes("landing") ||
    p.includes("portfolio") ||
    p.includes("kello") ||
    p.includes("timer");

  const hasAuthOrUsers =
    /\b(user|users|auth|login)\b/i.test(p) ||
    p.includes("käyttäjä") ||
    p.includes("kirjautu") ||
    p.includes("profiili");

  const hasPayments =
    p.includes("stripe") ||
    p.includes("payment") ||
    p.includes("maksu") ||
    p.includes("tilaus") ||
    p.includes("subscription") ||
    p.includes("checkout") ||
    p.includes("billing");

  const hasAi =
    /\b(ai|llm|gpt|claude|gemini|rag)\b/i.test(p) ||
    p.includes("openai") ||
    p.includes("openrouter") ||
    p.includes("tekoäly") ||
    p.includes("tekoaly") ||
    p.includes("kielimalli");

  const hasEmail =
    p.includes("email") ||
    p.includes("sähköposti") ||
    p.includes("resend") ||
    p.includes("sendgrid") ||
    p.includes("newsletter") ||
    p.includes("uutiskirje");

  // Determine Tier
  let tier: "lightweight" | "standard" | "heavy" = "standard";
  if (isLightweightGameOrTool && !hasPayments && !hasAi && !hasAuthOrUsers) {
    tier = "lightweight";
  } else if (hasPayments || hasAi || (hasAuthOrUsers && hasEmail)) {
    tier = "heavy";
  }

  // Determine Database Recommendation
  let dbNeeded = true;
  let dbType: "none" | "sqlite" | "postgresql" = "sqlite";
  let dbReason = "";

  if (tier === "lightweight") {
    dbNeeded = false;
    dbType = "none";
    dbReason =
      "This application is a lightweight client-side tool. You do not need a separate server database — you can store state in browser LocalStorage or React state.";
  } else if (tier === "heavy" && hasPayments) {
    dbType = "postgresql";
    dbReason =
      "A multi-user SaaS or payment service benefits from a robust PostgreSQL relational database (e.g., Supabase or Neon) for strict database transactions.";
  } else {
    dbType = "sqlite";
    dbReason =
      "SQLite is the best and fastest choice for local file-based development: it requires no separate database server installation and works with zero config.";
  }

  // Determine Required Environment Variables
  const envVars: EnvVariableSpec[] = [];

  if (dbNeeded) {
    if (dbType === "sqlite") {
      envVars.push({
        key: "DATABASE_URL",
        description: "Path to the local SQLite database file",
        sampleValue: 'file:./dev.db',
        whereToGet: "Configured automatically for a local file.",
        required: true,
      });
    } else {
      envVars.push({
        key: "DATABASE_URL",
        description: "PostgreSQL database connection string",
        sampleValue: 'postgresql://postgres:password@localhost:5432/app?schema=public',
        whereToGet: "Create a free database at supabase.com or neon.tech.",
        required: true,
      });
    }
  }

  if (hasAuthOrUsers) {
    envVars.push({
      key: "NEXTAUTH_SECRET",
      description: "Encryption key for session tokens and cookies",
      sampleValue: "your-random-32-char-secret-key",
      whereToGet: "Generate a random key with `openssl rand -base64 32`.",
      required: true,
    });
    envVars.push({
      key: "NEXTAUTH_URL",
      description: "Base URL of the application for authentication redirects",
      sampleValue: "http://localhost:3000",
      whereToGet: "For local development, use http://localhost:3000.",
      required: true,
    });
  }

  if (hasAi) {
    envVars.push({
      key: "OPENROUTER_API_KEY",
      description: "OpenRouter or OpenAI API key for calling AI models",
      sampleValue: "your-openrouter-api-key-here",
      whereToGet: "Get a key at openrouter.ai/keys or platform.openai.com.",
      required: true,
    });
  }

  if (hasPayments) {
    envVars.push({
      key: "STRIPE_SECRET_KEY",
      description: "Stripe payment service secret API key",
      sampleValue: "your-stripe-secret-key-here",
      whereToGet: "Create a free developer account and copy the key at dashboard.stripe.com/apikeys.",
      required: true,
    });
    envVars.push({
      key: "STRIPE_WEBHOOK_SECRET",
      description: "Webhook signature verification secret for payment events",
      sampleValue: "your-stripe-webhook-secret-here",
      whereToGet: "Obtain this via the Stripe CLI or the Webhooks section in the Stripe Dashboard.",
      required: false,
    });
  }

  if (hasEmail) {
    envVars.push({
      key: "RESEND_API_KEY",
      description: "Resend email service API key for transactional emails",
      sampleValue: "your-resend-api-key-here",
      whereToGet: "Create a free account at resend.com and generate an API key.",
      required: true,
    });
  }

  // Generate .env.local.example file content
  let envExampleContent = "";
  if (envVars.length === 0) {
    envExampleContent = `# .env.local.example
# This project is a Lightweight Client App.
# You do not need any separate environment variables or external API keys to run the application!
`;
  } else {
    envExampleContent = `# .env.local.example
# Copy this file to .env.local and set your own keys:
# cp .env.local.example .env.local
# NOTE: Never commit real secret keys to version control!

${envVars
  .map((ev) => `# ${ev.description}\n# Where to get: ${ev.whereToGet}\n${ev.key}="${ev.sampleValue}"\n`)
  .join("\n")}`;
  }

  let tierLabel = "🟡 Standard Fullstack";
  let summary = "Uses a standard Next.js server architecture and a lightweight SQLite database.";
  let guidance =
    "The project uses an established fullstack architecture. You can run the database locally without external cloud services.";

  if (tier === "lightweight") {
    tierLabel = "🟢 Lightweight App";
    summary = "Lightweight client-side application without a heavy backend or database.";
    guidance =
      "This application does not require database setup or API keys. It works immediately right in the browser!";
  } else if (tier === "heavy") {
    tierLabel = "🟣 Enterprise SaaS & AI";
    summary = "Demanding fullstack system requiring external services and API keys.";
    guidance =
      "This application requires external services (such as Stripe or AI) to function. Remember to copy .env.local.example and configure the required keys before deploying to production.";
  }

  return {
    tier,
    tierLabel,
    database: {
      needed: dbNeeded,
      type: dbType,
      reason: dbReason,
    },
    envVariables: envVars,
    envExampleContent,
    summary,
    guidance,
  };
}

/**
 * Infer technology stack, database necessity, and generate .env.local.example.
 * Server Action (must be async).
 */
export async function inferTechStackAndEnv(
  prompt: string,
  architectureJson?: string
): Promise<TechStackProfile> {
  const openai = prompt.trim().length > 10 ? getOpenRouterClient() : null;

  if (openai) {
    try {

      const systemPrompt = `You are a Principal Software Architect.
Analyze the user's project idea and recommend the leanest and most effective technology stack and environment variables.

Rules:
- For simple games, calculators, converters, or landing pages: tier is "lightweight", database.needed is false, database.type is "none". Do NOT require external API keys.
- For typical CRUD or team apps: tier is "standard", database is "sqlite".
- For payments, AI integrations, or complex multi-tenant apps: tier is "heavy", database is "postgresql".

Respond ONLY with valid JSON in this exact structure without markdown backticks:
{
  "tier": "lightweight|standard|heavy",
  "tierLabel": "🟢 Lightweight App|🟡 Standard Fullstack|🟣 Enterprise SaaS & AI",
  "database": {
    "needed": true|false,
    "type": "none|sqlite|postgresql",
    "reason": "Explanation in English of why this database was chosen"
  },
  "envVariables": [
    {
      "key": "KEY_NAME",
      "description": "Description in English",
      "sampleValue": "example",
      "whereToGet": "Where to get the key in English",
      "required": true
    }
  ],
  "envExampleContent": "Full .env.local.example file text",
  "summary": "Summary in English",
  "guidance": "Guidance for the user in English"
}`;

      const response = await openai.chat.completions.create({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `User project idea: ${prompt}\nArchitecture: ${architectureJson || "none"}` },
        ],
        temperature: 0.2,
      });

      const raw = response.choices[0]?.message?.content?.trim() || "";
      const cleaned = raw.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);

      if (parsed.tier && parsed.database) {
        return parsed as TechStackProfile;
      }
    } catch (err) {
      console.warn("AI tech stack inference failed, using smart fallback:", err);
    }
  }

  return inferFallbackTechStack(prompt, architectureJson);
}

/**
 * Write .env.local.example to the project's target homebase directory.
 * Server Action (must be async).
 */
export async function writeEnvExampleToDisk(
  projectId: string,
  content: string
): Promise<{ success: boolean; fullPath?: string; error?: string }> {
  return await writeProjectFileToDisk(projectId, ".env.local.example", content);
}
