// POST /api/chat  { messages: [{ role: "user" | "assistant", content: string }] }
// Returns          { reply: string, source: "ai" | "faq" }
//
// Vercel serverless function behind the dental-clinic chatbot demo.
// Needs ANTHROPIC_API_KEY in the Vercel project's environment variables.
// Without it, the bot still answers common questions from the FAQ fallback.

import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT, fallbackAnswer } from "./_clinic.js";

const MODEL = process.env.CHAT_MODEL || "claude-opus-5-5";
const MAX_TURNS = 12;        // only the last 12 messages are sent
const MAX_CHARS = 600;       // per message, to keep the public demo cheap
const RATE_LIMIT = 30;       // messages per IP per hour (per server instance)

const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) {
    return res.status(429).json({ reply: "You've sent a lot of messages! Please call us at (512) 555-0142 and we'll help right away.", source: "faq" });
  }

  // Clean the history the browser sent: valid roles, non-empty strings, capped length.
  const raw = Array.isArray(req.body?.messages) ? req.body.messages : [];
  let messages = raw
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS) }))
    .slice(-MAX_TURNS);
  while (messages.length && messages[0].role !== "user") messages.shift();

  const last = messages.at(-1);
  if (!last || last.role !== "user") return res.status(400).json({ error: "Last message must be from the user" });

  if (!client) return res.json({ reply: fallbackAnswer(last.content), source: "faq" });

  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 1024,
      output_config: { effort: "low" },             // short FAQ answers don't need deep thinking
      cache_control: { type: "ephemeral" },         // caches the clinic info between visitors
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",                          // if the model declines, the API retries on a fallback model
      system: SYSTEM_PROMPT,
      messages,
    });

    if (response.stop_reason === "refusal") {
      return res.json({ reply: fallbackAnswer(last.content), source: "faq" });
    }

    const reply = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();

    return res.json({ reply: reply || fallbackAnswer(last.content), source: reply ? "ai" : "faq" });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("Invalid ANTHROPIC_API_KEY");
    } else if (error instanceof Anthropic.RateLimitError) {
      console.error("Anthropic rate limit hit");
    } else if (error instanceof Anthropic.APIError) {
      console.error(`Anthropic API error ${error.status}:`, error.message);
    } else {
      console.error("Chat error:", error);
    }
    return res.json({ reply: fallbackAnswer(last.content), source: "faq" });
  }
}
