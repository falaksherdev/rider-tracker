# Rider Tracker

Expense and earnings tracker for bike riders (Next.js + MongoDB + Tailwind).

## Run locally
1. Copy `.env.example` to `.env.local` and fill in the values.
2. `npm install`
3. `npm run dev`

## Deploy on Netlify
1. Push the code to GitHub and import the repo in Netlify.
2. Add these environment variables: `MONGODB_URI`, `APP_PASSWORD`, `AUTH_SECRET`.
3. In MongoDB Atlas, allow `0.0.0.0/0` under Network Access.
