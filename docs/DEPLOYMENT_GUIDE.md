# Deployment & Admin Setup Guide

This guide covers the end-to-end deployment of your News Website, domain configuration, and the secure setup of your initial administrator accounts.

## Technology Stack Overview
- **Hosting (Frontend/API):** Vercel
- **Database:** Supabase (PostgreSQL)
- **Media Storage:** Cloudflare R2
- **DNS & Domain:** Cloudflare

---

## Phase 1: Database Setup (Supabase)
1. Go to [Supabase](https://supabase.com/) and create a new project.
2. Save your **Database Password** securely.
3. Once the project is provisioned, go to **Project Settings > Database**.
4. Copy the **Transaction connection string (Pooler)**. This is your `DATABASE_URL`.
5. Copy the **Session connection string (Direct)**. This is your `DIRECT_URL`.

---

## Phase 2: Media Storage Setup (Cloudflare R2)
1. Go to your [Cloudflare Dashboard](https://dash.cloudflare.com/) and navigate to **R2 Object Storage**.
2. Create a new bucket (e.g., `news-website-media`).
3. Go to **Manage R2 API Tokens** and create a new token with **Edit** permissions for your bucket.
4. Note down the **Access Key ID**, **Secret Access Key**, and the **S3 API URL** for your account.

---

## Phase 3: Deployment (Vercel)
1. Push your code to a GitHub, GitLab, or Bitbucket repository.
2. Go to [Vercel](https://vercel.com/) and click **Add New > Project**.
3. Import your repository.
4. In the **Environment Variables** section, add the following (replace with your actual values):
   - `DATABASE_URL` (From Supabase)
   - `DIRECT_URL` (From Supabase)
   - `R2_ACCESS_KEY_ID` (From Cloudflare)
   - `R2_SECRET_ACCESS_KEY` (From Cloudflare)
   - `R2_BUCKET_NAME` (e.g., `news-website-media`)
   - `R2_ACCOUNT_ID` (Found in your Cloudflare R2 dashboard)
   - `BETTER_AUTH_SECRET` (Generate a random secure string)
   - `BETTER_AUTH_URL` (Your production domain, e.g., `https://yourdomain.com`)
5. Click **Deploy**. Vercel will build and launch your application.

---

## Phase 4: Domain Configuration (Cloudflare DNS)
1. In Vercel, go to your project's **Settings > Domains**.
2. Add your custom domain (e.g., `yourdomain.com`).
3. Vercel will give you the required DNS records (usually an `A` record pointing to `76.76.21.21` and a `CNAME` for `www`).
4. Go to your Cloudflare Dashboard, select your domain, and navigate to **DNS**.
5. Add the records provided by Vercel. 
   *(Note: You can leave the Cloudflare proxy "orange cloud" enabled for DDoS protection).*

---

## Phase 5: The Dual-Admin Setup Strategy

As requested, the system will have two initial admins:
1. **The Test Admin (Developer):** Access is granted via the `test_admin_bypass=true` cookie you set up in `proxy.ts`. 
2. **The Production Admin (Owner/Editor):** Created via the `/setup-admin` page.

### Workflow:
1. **Deploy to Vercel first.** Do not delete the `/setup-admin` page yet.
2. Once the site is live at your domain, navigate to `https://yourdomain.com/setup-admin`.
3. Fill out the form to create the primary Production Admin account.
4. Verify you can log in to the dashboard using this new account.
5. **CRITICAL POST-DEPLOYMENT STEP:** Once the Production Admin is successfully created on the live database, you must remove the setup route to prevent anyone else from creating an admin account. 
6. In your local codebase, delete the setup page:
   ```bash
   rm -rf app/setup-admin
   ```
7. Commit this deletion and push to GitHub. Vercel will automatically redeploy the site without the setup page.

### How the Developer (Test Admin) accesses the live site:
Whenever you, as the developer, need to access the live admin dashboard without logging into the Production Admin account, simply open your browser's Developer Tools (F12) > Application > Cookies, and add a cookie:
- **Name:** `test_admin_bypass`
- **Value:** `true`

You will instantly bypass the authentication proxy and gain access to the `/admin` routes.
