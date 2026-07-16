# Phase 12: Growth & Automation Specification

## Overview
This phase introduces essential features required for a fully functional, authentic, and engaging news website. This includes an automated news scraper for the site header, advanced SEO mechanisms (Sitemap, OpenGraph), user commenting, and a newsletter subscription system.

## Features

### 1. Auto Scraper (Header Ticker)
- **Goal:** Display real-time, global breaking news in the red header ticker to make the site feel "alive" and highly authoritative.
- **Mechanism:** The `SiteHeader` (which is a Next.js Server Component) will fetch a highly reliable public RSS feed (e.g., BBC News or Reuters RSS).
- **Optimization:** We will use Next.js `fetch` with a `revalidate: 300` (5 minutes) cache interval. This ensures the scrape is completely automated, lightning-fast, and will not get rate-limited by external servers. We will parse the XML using the `rss-parser` npm package or simple XML regex to extract the top 5 headlines.

### 2. SEO & Authenticity Upgrades (Group A)
- **Dynamic Sitemap:** We will utilize Next.js 15's native `sitemap.ts` to automatically generate a standard `sitemap.xml` file by querying the Prisma database for all published posts and categories.
- **RSS Feed:** We will create an `app/feed.xml/route.ts` API endpoint that dynamically generates a valid RSS 2.0 XML feed of our latest articles so readers (and Google News) can subscribe.
- **OpenGraph & Twitter Meta Tags:** We will add the `generateMetadata` function to `app/post/[slug]/page.tsx`. This dynamically injects `<meta property="og:image">`, `<meta property="og:title">`, and Twitter Card data so that links shared on social media generate rich preview cards.
- **User Commenting:** We will implement the front-end for readers to leave comments on articles.

### 3. Newsletter Subscription (Group C)
- **Goal:** Allow readers to subscribe to daily briefings.
- **Mechanism:** We will design a sleek, embedded Newsletter form within the `SiteFooter` component.
- **Backend:** We will add a new `Subscriber` model to the Prisma schema (`email`, `subscribedAt`) and create a Server Action to securely save user emails into the database.
