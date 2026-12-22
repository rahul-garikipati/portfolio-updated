# Rahul Garikipati — Portfolio

React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide and React Router, with an optional serverless AI assistant. Deploys to Vercel.

## Before you deploy publicly

The downloadable resume (`public/Rahul-Garikipati-Resume.pdf`) is the original file. It contains:

- Rahul's **phone number**, which the website itself never shows
- academic scores
- unfilled placeholders: `[X%]` and `[X ms]`

Get Rahul's approval, or replace the file with a corrected resume (keep the same file name). Do this **before** pushing to a public GitHub repository, because Git history keeps old files. `assets/` is git-ignored.

Also confirm with Rahul:

- The resume dates the DSA certification (July 2024) before the DSA training (October–November 2024).
- The case-study wording (problem, solution, layer descriptions, applications) was written from the resume bullets. He should check it matches what he built.

## Run locally

Needs Node 22.12 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck and production build
npm run preview    # serve the build
npm test           # browser and API tests (uses installed Google Chrome)
npm run assets     # regenerate photos, social image and touch icon from ./assets
```

`npm run assets` needs the original photograph in `./assets`. The generated images are already in `public/`.

## Edit content

Everything about Rahul is in [`src/data/profile.ts`](src/data/profile.ts): intro, projects, skills and their evidence, training, certifications and education. The site, terminal and assistant all read from it.

- **Repository or demo buttons:** fill in `repoUrl` or `demoUrl` on a project. Empty values show no button.
- **Academic scores:** set `showScores: true`. They are hidden by default but are still part of the JavaScript bundle.
- **Metrics:** add only measured, verified results.
- **Name, email or title in search and social previews:** also edit `index.html` and `scripts/prepare-assets.mjs`.

## Ask Rahul assistant

Without configuration it answers from a built-in knowledge base ([`src/lib/knowledge.ts`](src/lib/knowledge.ts)), with no network calls.

To use an LLM, set `ANTHROPIC_API_KEY` in Vercel's environment variables and redeploy. The key is used only by [`api/chat.ts`](api/chat.ts); the browser receives just an on/off flag at build time. If the API fails, the built-in answers take over.

- The default model is `claude-opus-5-6`; override it with `ANTHROPIC_MODEL`. The request uses Anthropic's server-side refusal fallback.
- The model requires 30-day data retention on the API account.
- The endpoint is public. Its rate limit is per server instance only, so **set a spend limit** in the Anthropic Console.
- `npm run dev` does not serve `/api`. Use `vercel dev` to try the LLM path locally.

## Deploy

1. `git init && git add . && git commit -m "Portfolio"`, then push to a GitHub repository.
2. Import the repository in Vercel. `vercel.json` already sets the build, routing and headers.
3. Optional: add `ANTHROPIC_API_KEY`. Set `SITE_URL` if you use a custom domain that Vercel does not report as the production URL.
4. Redeploy after changing environment variables.

## Structure

```
api/chat.ts            serverless assistant
src/data/profile.ts    all content
src/lib/               assistant knowledge, theme
src/components/        navbar, diagrams, assistant, background
src/sections/          home page sections
src/pages/             home, case study, 404
tests/                 Playwright browser and API tests
```
