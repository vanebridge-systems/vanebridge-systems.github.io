# VaneBridge AI Assistant — Cloudflare Worker

This Worker keeps the Gemini API key server-side. Never put the key in website HTML, browser JavaScript, GitHub commits, or a public config file.

## Deploy

1. Sign in to Cloudflare and open **Workers & Pages**.
2. Create a Worker named `vanebridge-ai-assistant`.
3. Deploy this folder using Wrangler (recommended) or paste `src/index.js` into the Worker editor and set the Worker name.
4. In the Worker settings, add a **Secret** named `GEMINI_API_KEY` and paste the Gemini API key there. Do not use a plain-text variable for the key.
5. Keep `GEMINI_MODEL` set to a model enabled for your Gemini API project and free-tier quota. The default is `gemini-3.8-flash`. If `GEMINI_MODEL` is set as a Worker variable, update it to `gemini-3.8-flash` or remove the override so the code default is used. Confirm that this model is enabled for the Gemini API project and check the current free-tier quota in Google AI Studio before deployment.
6. Deploy the Worker and copy its HTTPS URL, for example `https://vanebridge-ai-assistant.<your-subdomain>.workers.dev`.
7. In the chatbot block near the end of `js/main.js`, change `var endpoint = window.VANEBRIDGE_CHAT_ENDPOINT || '';` to `var endpoint = window.VANEBRIDGE_CHAT_ENDPOINT || 'https://YOUR-WORKER.workers.dev/chat';` using your actual Worker URL, then submit that website change through a separate PR. Do not put the Gemini key in this file.

## Local / CLI deployment

From this directory:

```sh
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

When prompted, paste the key into the terminal prompt. Do not commit a `.dev.vars` file. If local testing requires one, add it to `.gitignore` and never commit it.

## Protection and limits

- CORS accepts only `https://vanebridgesystems.tech` and `https://www.vanebridgesystems.tech`.
- Request bodies are constrained by message count and message length.
- A best-effort in-memory per-isolate throttle limits bursts. It is not a globally consistent rate limiter; add Cloudflare Turnstile and a shared rate-limit store (for example Durable Objects/KV) before promoting the bot for high-traffic use.
- Gemini free-tier quotas are controlled by Google and can change. Check the project's current limits in Google AI Studio.
- Do not invite visitors to submit confidential data. Chat messages are sent to Google Gemini for response generation.
- The Worker does not store chat transcripts.
