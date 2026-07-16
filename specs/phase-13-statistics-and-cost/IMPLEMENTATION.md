# Phase 13: Implementation Plan

## 1. Database Schema Updates
We need reliable historical tracking without parsing all records continuously. We will introduce:
- **`ActivityLog` Model:** Tracks `actionType` (e.g., 'POST_PUBLISHED', 'POST_DELETED', 'MEDIA_UPLOADED', 'MEDIA_DELETED'), `details`, and `timestamp`.
- **`YearlySummary` Model:** Pre-aggregated row per year storing published count, deleted count, max storage used. 
- **`SystemMetrics` Model:** A single-row or key-value store to keep running tallies of Class A and Class B operations, plus current storage bytes used.

## 2. Server Action Interceptors
Instead of just calling `prisma.post.delete`, our Server Actions will now:
- Log the event to `ActivityLog`.
- Update the `YearlySummary` for the current year.
- Increment the `SystemMetrics` (e.g., uploading an image increases total storage bytes and increments Class A operations).

## 3. Calculation Utilities
Located in `lib/r2-calculator.ts`:
- Cloudflare R2 Pricing Constants:
  - Storage: First 10GB free, then $0.015 / GB-month.
  - Class A Ops: First 1,000,000 free, then $4.50 / million.
  - Class B Ops: First 10,000,000 free, then $0.36 / million.
  - Egress (Bandwidth): Free.
- Functions will take current usage and evaluate final dollar amounts.

## 4. UI Components
- Build modular server components inside `app/admin/statistics/components/`.
- Use `shadcn/ui` Card, Table, and Progress components.
- Make heavy use of CSS Grid for a dashboard feel.

## 5. Projections Engine
A helper function that applies standard multipliers to current monthly averages to predict future costs across specified thresholds (10GB, 25GB, etc.).
