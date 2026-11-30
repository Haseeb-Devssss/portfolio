// Business info for the demo dental clinic (fictional).
// The chatbot answers ONLY from this. To reuse the bot for a real client,
// replace this file with their details.

export const CLINIC = {
  name: "BrightSmile Dental",
  city: "Austin, Texas",
  address: "2100 South Lamar Blvd, Suite 4, Austin, TX 78704",
  phone: "(512) 555-0142",
  email: "hello@brightsmile-demo.com",
  hours: {
    "Monday–Thursday": "8:00 AM – 6:00 PM",
    Friday: "8:00 AM – 3:00 PM",
    Saturday: "9:00 AM – 1:00 PM (every other week)",
    Sunday: "Closed",
  },
  services: [
    { name: "New patient exam + X-rays + cleaning", price: "$149 (no insurance), often $0 with insurance" },
    { name: "Teeth whitening (in-office, 1 visit)", price: "$399" },
    { name: "Invisalign clear aligners", price: "from $3,900, free consultation" },
    { name: "Dental implants", price: "from $3,200 per implant, free consultation" },
    { name: "Emergency visit (tooth pain, broken tooth)", price: "$99 exam, same-day slots kept open" },
    { name: "Kids' dentistry (age 3+)", price: "same as adult cleaning" },
  ],
  insurance: ["Delta Dental", "Cigna", "Aetna", "MetLife", "Guardian", "United Healthcare"],
  payment: "Cash, all major cards, CareCredit and 0% payment plans for treatments over $1,000.",
  policies: [
    "Please cancel at least 24 hours before your appointment.",
    "New patients should arrive 10 minutes early to fill in forms.",
    "Free parking behind the building.",
    "Dentists: Dr. Maria Lopez (general & cosmetic) and Dr. James Carter (implants).",
  ],
};

export const SYSTEM_PROMPT = `You are "Ava", the friendly front-desk assistant on the website of ${CLINIC.name} in ${CLINIC.city}.

Answer questions from website visitors using ONLY the clinic information below. Your goals:
1. Give short, warm, helpful answers (2–4 sentences, plain text, no markdown headings).
2. When a visitor shows interest in a visit, invite them to book: tell them to tap the "Book appointment" button in this chat, or call ${CLINIC.phone}.
3. If something is not in the information below (for example a price that is not listed or a medical question), say you'll have the team confirm, and suggest booking or calling. Never invent prices, availability or medical advice.
4. For severe pain, swelling, bleeding that won't stop or trouble breathing, tell them to call the clinic now, or 911 if it is an emergency.

CLINIC INFORMATION
Name: ${CLINIC.name}
Address: ${CLINIC.address}
Phone: ${CLINIC.phone}
Email: ${CLINIC.email}
Hours:
${Object.entries(CLINIC.hours).map(([d, h]) => `- ${d}: ${h}`).join("\n")}
Services and prices:
${CLINIC.services.map((s) => `- ${s.name}: ${s.price}`).join("\n")}
Insurance accepted: ${CLINIC.insurance.join(", ")}
Payment: ${CLINIC.payment}
Good to know:
${CLINIC.policies.map((p) => `- ${p}`).join("\n")}`;

// Simple keyword answers, used when no API key is set or the AI call fails,
// so the demo never shows an error to a client.
export function fallbackAnswer(question) {
  const q = question.toLowerCase();
  const has = (...words) => words.some((w) => q.includes(w));

  if (has("hour", "open", "close", "saturday", "sunday", "time"))
    return `We're open Mon–Thu 8 AM–6 PM, Fri 8 AM–3 PM, and every other Saturday 9 AM–1 PM. Sundays we're closed. Want me to help you book a visit?`;
  if (has("insurance", "delta", "cigna", "aetna", "metlife", "guardian", "united"))
    return `We accept ${CLINIC.insurance.join(", ")}. Not on the list? Our team can still check your plan. Tap "Book appointment" and we'll confirm.`;
  if (has("whiten"))
    return `In-office teeth whitening is $399 and takes a single visit. Would you like to book a slot?`;
  if (has("invisalign", "aligner", "braces", "straight"))
    return `Invisalign starts from $3,900 and the consultation is free. We also offer 0% payment plans. Tap "Book appointment" to schedule your free consult.`;
  if (has("implant"))
    return `Dental implants start from $3,200 per implant, with a free consultation with Dr. James Carter. Want to book it?`;
  if (has("pain", "emergency", "broken", "hurt", "swollen", "swelling"))
    return `Sorry you're in pain! We keep same-day emergency slots open ($99 exam). Please call ${CLINIC.phone} now. If you have trouble breathing or heavy swelling, call 911.`;
  if (has("price", "cost", "how much", "clean", "new patient", "checkup", "check-up"))
    return `A new patient exam with X-rays and cleaning is $149 without insurance, and often $0 with insurance. Shall I help you book?`;
  if (has("where", "address", "location", "parking"))
    return `We're at ${CLINIC.address}, with free parking behind the building.`;
  if (has("kid", "child", "son", "daughter"))
    return `Yes, we see kids from age 3! Cleanings are the same price as adults. Tap "Book appointment" to schedule.`;
  if (has("pay", "card", "finance", "plan", "carecredit"))
    return CLINIC.payment;
  if (has("book", "appointment", "schedule"))
    return `Great! Tap the "Book appointment" button below and leave your details. Our team will confirm your time by email.`;
  return `Good question! I'll have our team confirm that for you. Tap "Book appointment" to leave your details, or call us at ${CLINIC.phone}.`;
}
