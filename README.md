# Transport Sahayak — BPCL Pakni Depot PWA

Unified web application and installable mobile PWA for Tank Lorries, Transporters, Retail Outlets, Helpline Requests, TREM Card, and Master Data Administration.

## Setup

1. **Create Supabase Tables**
   - Open your Supabase project SQL Editor and run [`supabase/schema.sql`](./supabase/schema.sql).
   - This creates `complaints`, `dhc_requests`, `grievances`, `feedbacks`, and `master_data` with Row Level Security policies.

2. **Local Development**
   ```bash
   npm install
   npm run dev
   ```

3. **Deploy to Vercel with GitHub**
   - Push this repository to GitHub (`git init`, `git add .`, `git commit -m "Initial commit"`, `git push`).
   - Import the GitHub repository in Vercel (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
   - Optionally set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings → Environment Variables.
