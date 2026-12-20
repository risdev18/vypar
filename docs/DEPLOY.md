# Deploying Vyapro Online (Free HTTPS for Mobile Barcode Scanning)

Mobile browsers (Android Chrome / iOS Safari) only allow **camera barcode scanning** on **`https://`** URLs.

## Option 1: Vercel (Recommended, 2 minutes)
1. Push this folder to a GitHub repo.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → select your repo.
3. Set **Root Directory** to `apps/web`.
4. Add **Environment Variables**:
   - `VITE_SUPABASE_URL` = `https://bnwwcrrnygddcasazdcu.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = your publishable key
5. Click **Deploy** — you immediately get a live `https://vyapro.vercel.app` link where **mobile camera barcode scanning works on every phone!**

## Before Wide Market Launch (Security Checklist)
- Replace open `mvp_all_*` RLS policies in Supabase with `auth.uid()`-scoped policies using Supabase Auth.
- Move the App Owner Admin password out of frontend code into Supabase Auth (or an Edge Function).
- Enable automated daily backups in Supabase Dashboard → Settings → Database.
