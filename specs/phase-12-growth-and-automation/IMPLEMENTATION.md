# Phase 12: Growth & Automation Implementation Guide

## 1. Auto Scraper (Header Ticker)
1. Install parser: `npm install rss-parser` (and `@types/rss-parser` as dev dependency).
2. Modify `components/site-header.tsx`.
3. Use Next.js cached fetch to grab the raw XML of a major news network RSS feed (e.g. `http://feeds.bbci.co.uk/news/world/rss.xml`).
4. Apply `{ next: { revalidate: 300 } }` so it aggressively caches for 5 minutes.
5. Parse the raw string using `new Parser().parseString()`.
6. Inject the top 5 `item.title` and `item.link` into the marquee ticker.

## 2. Dynamic Sitemap
1. Create `app/sitemap.ts`.
2. Import `prisma` from `@/lib/db`.
3. Query all `Post` and `Category` slugs.
4. Return an array of objects conforming to Next.js `MetadataRoute.Sitemap` type.

## 3. Dynamic RSS Feed
1. Create `app/feed.xml/route.ts`.
2. Use Prisma to fetch the latest 20 published posts.
3. Construct standard `<rss version="2.0">` XML string.
4. Return it as a `new NextResponse(xml, { headers: { 'Content-Type': 'application/xml' } })`.

## 4. OpenGraph Social Cards
1. In `app/post/[slug]/page.tsx`, export an async `generateMetadata({ params })` function.
2. Fetch the post by slug.
3. Return an object containing `title`, `description` (from subtitle or content), `openGraph.images` (from coverImage), and `twitter.card`.

## 5. Newsletter System
1. Edit `prisma/schema.prisma` and append:
   ```prisma
   model Subscriber {
     id        String   @id @default(cuid())
     email     String   @unique
     createdAt DateTime @default(now())
   }
   ```
2. Create `app/actions/newsletter.ts` Server Action to insert the email.
3. Edit `components/site-footer.tsx` to include an `<form action={newsletterAction}>` with an email input and submit button.
