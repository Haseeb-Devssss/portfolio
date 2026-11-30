// POST /api/lead  { name, email, phone?, service?, message?, source? }
//
// Receives leads from the demo pages and forwards them to the n8n workflow
// (Demo A) when N8N_WEBHOOK_URL is set in the Vercel environment variables.
// Without it, the lead is accepted and only logged, so the demo still works.

const isEmail = (s) => typeof s === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const clean = (s, max = 500) => (typeof s === "string" ? s.trim().slice(0, max) : "");

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const body = req.body || {};
  if (clean(body.website)) return res.json({ ok: true }); // honeypot field: bots fill it, people don't

  const lead = {
    name: clean(body.name, 100),
    email: clean(body.email, 200),
    phone: clean(body.phone, 40),
    service: clean(body.service, 100),
    message: clean(body.message, 1000),
    source: clean(body.source, 60) || "website",
    submittedAt: new Date().toISOString(),
  };

  if (!lead.name || !isEmail(lead.email)) {
    return res.status(400).json({ ok: false, error: "Please enter your name and a valid email." });
  }

  const url = process.env.N8N_WEBHOOK_URL;
  if (!url) {
    console.log("Lead received (N8N_WEBHOOK_URL not set):", lead);
    return res.json({ ok: true, forwarded: false });
  }

  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(`n8n responded ${r.status}`);
    return res.json({ ok: true, forwarded: true });
  } catch (error) {
    console.error("Could not forward lead to n8n:", error.message);
    // The visitor still sees success; the lead is in the Vercel logs.
    return res.json({ ok: true, forwarded: false });
  }
}
