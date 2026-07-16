# Deployment Guide

This project is built to run entirely on serverless edge architecture. Follow these instructions to deploy successfully.

## 1. Supabase (Database)
1. Create a new project on [Supabase](https://supabase.com).
2. Go to **Settings > Database** and copy your Connection String (URI).
3. Ensure you copy the pooled connection string (Port 6543) if deploying to a serverless environment like Vercel.
4. Set the `DATABASE_URL` environment variable.
5. Run `npx prisma db push` to push the schema to your production database.

## 2. Cloudflare R2 (Media Storage)
1. Log in to [Cloudflare](https://dash.cloudflare.com) and navigate to **R2**.
2. Create a new bucket (e.g., `news-portal-media`).
3. Go to bucket settings and allow **Public Access** (copy the public URL to `NEXT_PUBLIC_R2_PUBLIC_URL`).
4. Generate an R2 API Token with **Edit** permissions.
5. Save the Account ID, Access Key, and Secret Access Key into your environment variables.

## 3. Vercel (Frontend & Backend)
1. Push this codebase to a GitHub/GitLab/Bitbucket repository.
2. Log in to [Vercel](https://vercel.com) and import the repository.
3. The framework preset should automatically detect **Next.js**.
4. In the Environment Variables section, add all variables defined in `.env.example`.
5. For `NEXT_PUBLIC_APP_URL`, use the domain Vercel provides (e.g., `https://my-news-portal.vercel.app`).
6. Click **Deploy**.

## 4. Cloudflare DNS (Domain Setup)
1. In Vercel, go to your project's **Settings > Domains** and add your custom domain (e.g., `my-news-portal.com`).
2. Go to Cloudflare DNS and add the CNAME or A records provided by Vercel.
3. Ensure the proxy status (orange cloud) is configured according to Vercel's recommendations (usually DNS Only for Vercel).

## 5. First Time Admin Setup
1. After deployment, navigate to your public URL and try accessing `/admin`.
2. You will be redirected to `/login`. Since there are no users, you will need to manually insert the first admin user directly into your Supabase database via the Supabase SQL Editor. Alternatively, you can temporarily expose a sign-up route, register, and then disable it.
