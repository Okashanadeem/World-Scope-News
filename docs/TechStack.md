# Tech Stack

## Frontend
* Next.js 15
* React 19
* TypeScript
* TailwindCSS
* shadcn/ui
* Framer Motion

## Backend
* Built into Next.js using Server Actions and Route Handlers.
* No separate backend.

## Database
* PostgreSQL
* Hosted on Supabase

## ORM
* Prisma

## Authentication
* Better Auth
* Roles: Admin initially (Future: Editor, Journalist, Super Admin)

## Media Storage
* Cloudflare R2 (or Supabase Storage as alternative)
* Used for both Images and Videos for cheap, fast CDN delivery.

## Hosting & Architecture
* Frontend: Vercel
* Database: Supabase
* Media: Cloudflare R2
* Domain/DNS: Cloudflare DNS

Domain -> Cloudflare -> Vercel -> Supabase & Cloudflare R2
