# Lead automation demo: setup

`workflow.json` is an n8n workflow. A new lead goes through these steps:

1. **Webhook** receives the lead from `/api/lead` (the roofing form and the dental chatbot both send here)
2. **Score lead** marks it Hot, Warm or Cold
3. **AI writes reply** uses the Claude API to write a personal first reply. If the call fails, a template reply is used instead.
4. **Save to Google Sheet**, **Email the customer** (Gmail) and **Hot lead?** run in parallel. A Hot lead triggers a **Telegram alert to the owner**.

## 1. Import

1. Open n8n. The n8n Cloud free trial works, or you can self-host.
2. Go to **Workflows → Import from file** and pick `workflow.json`.

## 2. Credentials

| Node | What to do |
|---|---|
| AI writes reply | Create a **Header Auth** credential. Name: `x-api-key`. Value: your Anthropic API key (console.anthropic.com). *Optional:* without a key the node fails softly and the template reply is used. |
| Save to Google Sheet | Connect your Google account. Create a Google Sheet with a tab named **Leads** and paste its URL into the node. Put this header row in row 1: `submittedAt, name, email, phone, service, message, source, business, owner, score, priority, replySubject, replyBody, aiWritten` |
| Email the customer | Connect your Gmail account. |
| Alert owner on Telegram | Create a bot with **@BotFather** and paste its token as the credential. To get your chat ID, message **@userinfobot**, then paste the ID into the node. |

## 3. Connect the website

1. Click **Activate** in n8n, then copy the **Production URL** of the Webhook node.
2. In Vercel, go to **Project → Settings → Environment Variables** and add these:
   - `N8N_WEBHOOK_URL` = the Production URL
   - `ANTHROPIC_API_KEY` = your key (this also powers the dental chatbot)
3. Redeploy.

## 4. Test

Open `/demos/lead-automation/`, click **Fill with example data**, enter your own email and submit. Within about 10 seconds you should get:

- a new row in the Sheet, marked **Hot**
- an AI-written email in your inbox
- a Telegram alert on your phone
