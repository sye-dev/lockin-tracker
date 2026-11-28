# Project Specification: Lock-In Tracker (`lockin-tracker`)

## 1. Goal & Stack
A clean, distraction-free study timer that logs completed focus sessions to the cloud so daily streaks and total hours persist across devices.
- **Frontend:** Vanilla HTML, CSS, and modular JavaScript (`timer.js`, `supabase.js`, `ui.js`)
- **Hosting:** Cloudflare Pages
- **Database:** Supabase (PostgreSQL with Row Level Security)

## 2. Database Schema (`focus_sessions` table)
Every completed timer block saves one row to Supabase with these columns:
- `id`: `uuid` (Primary Key, auto-generated)
- `task_tag`: `text` (e.g., `Web Dev`, `C++`, `Math`)
- `duration_minutes`: `int4` (e.g., `25` or `50`)
- `completed_at`: `timestamptz` (auto-filled with current timestamp)

## 3. Core MVP Features (Acceptance Criteria)
- [ ] **Preset Timer:** Switch between a 25-minute and 50-minute countdown with Start, Pause, and Reset controls.
- [ ] **Subject Tagging:** Pick or type a study tag before starting a session.
- [ ] **Cloud Sync:** Automatically insert a new row into `focus_sessions` when a countdown hits `00:00`.
- [ ] **Session History:** Fetch and display recent completed sessions and total minutes studied from Supabase on page load.

## 4. Non-Goals (Out of Scope for v1)
- No user login/signup screens (single-user personal tracker protected by RLS).
- No charts, graphs, or complex analytics dashboards.
- No heavy frontend frameworks (React, Next.js, Tailwind) — keep it pure HTML/CSS/JS.