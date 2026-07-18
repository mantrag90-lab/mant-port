# Mantra Gupta Portfolio

React, Vite, Tailwind CSS, Framer Motion, Express, and Gemini-powered portfolio.

## Local development

1. Copy `.env.example` to `.env` and replace `GEMINI_API_KEY=your_google_ai_studio_api_key` with an actual API key from Google AI Studio. Keep this value server-side only. The placeholder value cannot authenticate requests.
2. Run `npm run dev`. It starts the Express API on port `3001` and Vite together.
3. Open the Vite URL. Requests to `/api` are proxied to Express on port `3001`.

## Production

Run `npm run build` followed by `npm start`. The Express server serves `dist` and both API endpoints.

### Vercel deployment

Deploy the `vite-project` directory as the Vercel project root. Vercel runs the Vite build and automatically deploys `api/chat.js` and `api/contact.js` as serverless functions; it does not run `server.js`.

In **Vercel → Project Settings → Environment Variables**, add `GEMINI_API_KEY` with a real key created in Google AI Studio and optionally set `GEMINI_MODEL` to `gemini-3.5-flash`. Add the variables for Production, Preview, and Development as needed, then redeploy. Never add the key with a `VITE_` prefix or expose it in client-side code.

## Chatbot knowledge

The verified chatbot context lives in `api/knowledge-base.js`. Update it whenever the portfolio content changes. The API only supplies that context to Gemini and directs it to return `I'm sorry, I don't have that information.` when an answer is unavailable.

## Security

The chat endpoint validates messages, limits requests to 30 per IP every 15 minutes, caps conversation history, and keeps the Gemini key in environment variables. For multi-instance/serverless deployments, move the in-memory rate-limit store to a shared service such as Upstash Redis.
