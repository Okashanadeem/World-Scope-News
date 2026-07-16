# Phase 13: Statistics & Cost Specification

## Overview
A new "Statistics & Cost" page in the Admin Dashboard to track operational insights, focusing on post publishing metrics, media storage usage, and intelligent Cloudflare R2 cost calculation and projections. 

## Requirements

### 1. Current Year Overview
- Total Published Posts
- Total Deleted Posts
- Net Active Posts
- Posts Published This Month
- Posts Deleted This Month

### 2. Yearly History
- Maintain one historical summary record per year.
- Table columns: Year, Published Posts, Deleted Posts, Net Posts, Storage Used, Estimated R2 Cost.

### 3. Storage Insights
- Current Storage Used vs. Remaining Free Storage.
- Storage Usage % (with progress bar).
- Largest Uploaded File & Average File Size.
- Storage Saved by Deleted Posts.

### 4. Cloudflare R2 Cost Calculator
- Utilize official R2 Standard Storage pricing structure.
- Track metrics internally on actions rather than estimating.
- Sections:
  - Storage (GB used / 10 GB Free)
  - Class A Operations (Used / 1,000,000 Free)
  - Class B Operations (Used / 10,000,000 Free)
  - Bandwidth (Free)
  - Total Estimated Monthly Cost & Yearly Cost.

### 5. Cost Projections
- Projections for 30 Days, 6 Months, and 1 Year if current usage continues.
- Scenario projections: If storage doubles, traffic doubles, storage reaches 10GB, storage reaches 25GB.

### 6. Recent Activity Log
- Feed of latest 10 actions: Published Post, Deleted Post, Media Uploaded, Media Deleted with exact Timestamps.

## Design
- Clean, SaaS-style layout.
- Fully responsive grid layout using shadcn/ui cards and standard UI conventions.
- Real-time or dynamically evaluated UI to reflect new actions instantly.
