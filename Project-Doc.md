# Architecture

```
news-portal/

│
├── docs/
│   ├── TechStack.md
│   ├── FolderStructure.md
│   ├── CodingStandards.md
│   ├── Deployment.md
│   ├── Database.md
│   ├── SEO.md
│   ├── Security.md
│   ├── MediaSystem.md
│   ├── Roadmap.md
│   └── Requirements.md
│
├── specs/
│
│   ├── phase-01-foundation/
│   │      ├── SPEC.md
│   │      ├── TASKS.md
│   │      └── IMPLEMENTATION.md
│
│   ├── phase-02-auth/
│   │      ├── SPEC.md
│   │      ├── TASKS.md
│   │      └── IMPLEMENTATION.md
│
│   ├── phase-03-admin/
│   │      ├── SPEC.md
│   │      ├── TASKS.md
│   │      └── IMPLEMENTATION.md
│
│   ├── phase-04-media/
│
│   ├── phase-05-posts/
│
│   ├── phase-06-public-site/
│
│   ├── phase-07-seo/
│
│   ├── phase-08-search/
│
│   ├── phase-09-contact/
│
│   ├── phase-10-testing/
│
│   └── phase-11-deployment/
│
└── source code...
```

---

# Recommended Tech Stack

Instead of WordPress or Laravel.

Use modern stack.

## Frontend

* Next.js 15
* React 19
* TypeScript
* TailwindCSS
* shadcn/ui
* Framer Motion

---

## Backend

Inside Next.js

Server Actions

Route Handlers

No separate backend.

---

## Database

PostgreSQL

Host on

Supabase

---

## ORM

Prisma

---

## Authentication

Better Auth

Only one admin account initially.

Future:

* Editor
* Journalist
* Super Admin

---

## Media Storage

DO NOT store videos inside VPS.

Instead use

Cloudflare R2

or

Supabase Storage

Images:

```
Cloudflare R2
```

Videos:

```
Cloudflare R2
```

Reason:

Cheap

Fast

CDN

Scalable

---

## Hosting

Frontend

Vercel

Database

Supabase

Media

Cloudflare R2

Domain

Cloudflare DNS

---

Result

```
Domain

↓

Cloudflare

↓

Vercel

↓

Supabase

↓

Cloudflare R2
```

Professional architecture.

---

# Features

## Public Website

Home

Category pages

Latest News

Trending

Editor's Picks

Search

Article page

Related Articles

Contact

About

Privacy

Terms

404

Sitemap

RSS Feed

---

## Admin Dashboard

Dashboard

Posts

Categories

Tags

Media

Comments

SEO

Settings

Users

Profile

Analytics

---

## Post Editor

Like Medium

Large title

Subtitle

Cover image

Video upload

Content blocks

Markdown

Rich Text

Gallery

Image captions

Video captions

Quote block

Code block

Heading

Lists

Links

Embeds

---

## IMPORTANT FEATURE

Publishing Date

Instead of

```
NOW()
```

Admin can choose

ANY DATE

Examples

```
15 June 2025

12 Jan 2023

5 Feb 2020
```

This date becomes

Published Date

NOT current timestamp.

Perfect for uploading historical news.

---

## Draft System

Draft

Published

Archived

Scheduled

Hidden

---

## SEO

Every article has

SEO Title

SEO Description

Keywords

OpenGraph Image

Twitter Card

Canonical URL

Slug

Schema.org

JSON-LD

Auto sitemap

robots.txt

RSS

---

## Media

Upload

Image

Video

GIF

PDF

WebP

Auto Compression

Thumbnail Generation

---

## Homepage

Hero

Breaking News

Latest

Trending

Most Viewed

Popular

Categories

Editor's Pick

Featured Video

Latest Videos

Footer

Exactly like professional news websites.

---

## Article Page

Hero Image

Date

Category

Author

Views

Share

Reading Time

Content

Images

Videos

Captions

Tags

Related Articles

Comment Section

Newsletter

---

## Search

Instant Search

Search by

Title

Category

Tag

Content

---

## Categories

Politics

Technology

Sports

Business

Education

Entertainment

Health

World

Local

Custom Categories

---

## Tags

Unlimited

---

## Contact

Form

Google Map

Social Media

Email

Phone

---

## Analytics

Dashboard

Views

Popular Posts

Top Categories

Visitors

---

# Database

Tables

```
users

posts

categories

tags

post_tags

media

comments

views

settings

pages

contact_messages

seo

sessions
```

---

# Deployment

Development

```
localhost
```

Production

```
Vercel
```

Database

```
Supabase
```

Media

```
Cloudflare R2
```

DNS

```
Cloudflare
```

---

# Future Ready

Mobile App API

RSS

Journalist Accounts

Advertisement System

Newsletter

Notifications

Breaking News Banner

Live Coverage

Bookmarks

Dark Mode

AI SEO

AI Summary

AI Translation

Multiple Languages

---

# Folder Structure

```
app/

components/

hooks/

lib/

server/

prisma/

public/

types/

actions/

services/

middleware/

config/

constants/

emails/

styles/

docs/

specs/

scripts/
```

---

# Development Rules

* TypeScript Strict Mode
* ESLint
* Prettier
* Husky
* Clean Architecture
* Repository Pattern where appropriate
* Modular Components
* Reusable Hooks
* Server Components by default
* Client Components only when necessary
* Responsive
* Accessible
* SEO First
* Mobile First
* No duplicate code
* Fully typed
* Environment variables documented
* Production ready

---

# Phases

## Phase 1

Project setup

Folder structure

Tech stack

Theme

Database

Authentication

---

## Phase 2

Admin Authentication

Protected Routes

Sessions

---

## Phase 3

Database

Prisma

Models

Migrations

---

## Phase 4

Media Upload

Cloudflare R2

Compression

Optimization

---

## Phase 5

Post Editor

Rich Editor

Drafts

Scheduling

Custom Publish Date

---

## Phase 6

Categories

Tags

Search

Filtering

---

## Phase 7

Homepage

Latest News

Trending

Cards

Hero

---

## Phase 8

Article Page

Related Posts

Sharing

Comments

---

## Phase 9

SEO

Metadata

RSS

Sitemap

Robots

Schema

---

## Phase 10

Dashboard

Analytics

Settings

Users

---

## Phase 11

Deployment

Vercel

Supabase

Cloudflare

Production Testing

Monitoring

---

## One recommendation

I would **replace Antigravity CLI's default workflow with a specification-driven workflow**:

* Start with generating all documentation under `docs/`.
* Then generate every `SPEC.md`, `TASKS.md`, and `IMPLEMENTATION.md` for each phase before writing application code.
* Only begin implementation after all specifications are complete and internally consistent.
* Require each phase to pass linting, type checking, and functional testing before moving to the next phase.
* Treat every phase as independently deployable, with no placeholder code or unfinished TODOs.
* Build with extensibility in mind so future features such as multi-author support, AI-assisted writing, multilingual content, advertising, newsletters, and mobile APIs can be added without major refactoring.

This approach produces a much more maintainable, production-grade codebase than generating features incrementally without an upfront architecture.
