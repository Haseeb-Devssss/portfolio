# Haseeb Ur Rehman | AI Automation & Web Developer

My personal portfolio website. I build modern websites, AI chatbots and automated business workflows with **n8n** and **Make**.

🔗 **Live site:** https://portfolio-omega-seven-kz1zmewaxd.vercel.app

---

## Services

- **Websites:** fast, responsive business websites and landing pages
- **AI chatbots:** chatbots that answer customers using the business's own information
- **Automation:** lead management, email follow-ups, Google Sheets and CRM workflows with n8n and Make

## Built with

- HTML5
- CSS3 (Flexbox, Grid, custom properties, media queries)
- JavaScript (vanilla, no frameworks)
- Hosted on [Vercel](https://vercel.com), which redeploys automatically on every push to `main`

## Progress

This site is built one module at a time.

| Module | Section | Status |
|---|---|---|
| 1 | Project setup and first deploy | ✅ Done |
| 2 | Bubble navbar, hero, button effects, typing effect | ✅ Done |
| 3 | Services, workflow diagram, cursor glow | ✅ Done |
| 4 | About, skills, scroll reveal animations | ✅ Done |
| 5 | Projects + live demos (AI chatbot, n8n lead automation) | ✅ Done |
| 6 | Contact form (connected to an n8n workflow) | ✅ Done |
| 7 | Mobile polish, SEO and launch | 🔄 Next |

## Live demos

| Demo | Path | Needs |
|---|---|---|
| AI receptionist chatbot (dental clinic) | `/demos/dental-chatbot/` | `ANTHROPIC_API_KEY` in Vercel env vars (answers from a built-in FAQ without it) |
| Lead → AI reply → Sheet → alert | `/demos/lead-automation/` | `N8N_WEBHOOK_URL` in Vercel env vars, plus the n8n workflow in `demos/lead-automation/` ([setup](demos/lead-automation/SETUP.md)) |

The serverless functions live in `api/` (`chat.js`, `lead.js`).

## Run it locally

```bash
git clone https://github.com/Haseeb-Devssss/portfolio.git
cd portfolio
```

Open `index.html` in a browser, or use the **Live Server** extension in VS Code and click **Go Live**.

## Project structure

```
portfolio/
├── index.html   # Page content
├── style.css    # Colours, layout and responsive styles
├── script.js    # Interactive parts (mobile menu, animations)
└── README.md
```

## Contact

Available for freelance work. Use the contact form on the [live site](https://portfolio-omega-seven-kz1zmewaxd.vercel.app) or message me on GitHub.
