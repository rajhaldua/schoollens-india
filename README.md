# SchoolLens India

> **Don't choose a school based only on its brochure.** Compare actual annual expenses, verified anonymous parent reviews, and teacher attention before paying the admission fee.

**SchoolLens India** is an education transparency platform for Indian parents. It separates published tuition fees from actual parent-reported out-of-pocket expenses (books, uniforms, transport, activities, and annual charges), pairs them with anonymous verified parent reviews, and provides a private expense diary with AI receipt extraction.

---

## Key Features

- **Editorial Landing Page (`/`)**: Split-screen introduction, zig-zag feature overview, Andheri West pilot schools, and locality updates signup.
- **School Discovery (`/explore`)**: Search and filter schools by name, locality, board (`CBSE`, `ICSE`, `IGCSE`, `State Board`), annual budget, and rating, displaying **Est. Actual Annual Cost** alongside **Official Tuition Only**.
- **Detailed School Profiles (`/schools/[slug]`)**:
  - Interactive **Actual Annual Expense Calculator** with explicit source tags (`Official Fee`, `Parent Reported`, `AI Estimated`) and sample sizes.
  - 3-year **Cost History** bar chart (Official Tuition vs. Actual Parent Total).
  - **Anonymous Verified Parent Reviews** across teaching quality, teacher attention, academic pressure, and value for money, with helpful voting and a moderated submission form.
  - Parent-reported **Transport Routes**, campus facilities, and admissions overview.
- **Side-by-Side Comparison (`/compare`)**: Compare up to 3 schools across annual cost, monthly equivalent, ratings, distance, and data confidence, with a responsive mobile card layout and WhatsApp-shareable links.
- **Private Expense Diary & Receipt AI (`/diary`)**:
  - Upload/snap school bills or paste bill text for AI extraction (`/api/ai/receipt`) with mandatory parent confirmation before saving.
  - Track annual spend by category, export CSV reports, and submit private parent verification evidence (`#verify`).
- **AI School Matcher (`/ai-matcher`)**: Rank local schools against your budget, board preference, and customizable priority weights (`Budget`, `Teaching`, `Teacher Attention`, `Commute`, `Low Pressure`, `Facilities`), with explicit missing-data notices.
- **Parent Sign Up (`/signup`)**: Supports **Continue with Google**, **Phone One-Time Passcode (+91)**, and **Email One-Time Passcode**, plus optional admission preferences (no child PII collected).
- **Admin Moderation (`/admin`)**: Review and approve/reject parent verification requests and moderate submitted reviews before publication.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling & UI | Tailwind CSS v4, `shadcn/ui`, Iconoir icons |
| Charts | Recharts |
| Database & Auth (Production) | Supabase PostgreSQL + Row Level Security (`supabase/migrations/001_initial_schema.sql`) |
| Local Development Store | JSON file persistence (`.data/schoollens-db.json`) with Andheri West pilot seed data |
| AI / Receipt OCR | Google Gemini API (`GEMINI_API_KEY`) with local development parser fallback |

---

## Getting Started

### 1. Install dependencies
```bash
pnpm install
```

### 2. Configure environment variables (optional for local mode)
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Without Supabase or Gemini keys, the app runs out of the box in **local pilot mode** using `.data/schoollens-db.json` and the built-in structured parser/matcher. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `GEMINI_API_KEY` in `.env.local` to connect production services.

### 3. Run the development server
```bash
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Production build
```bash
pnpm run build
pnpm start
```

---

## Project Structure

```text
src/
  app/
    page.tsx                 # Editorial landing page
    explore/page.tsx         # School discovery & filters
    schools/[slug]/page.tsx  # School profile, cost calculator, reviews & transport
    compare/page.tsx         # 3-school comparison matrix & chart
    diary/page.tsx           # Private expense diary, receipt AI & parent verification
    ai-matcher/page.tsx      # Weighted AI school matcher
    signup/page.tsx          # Google, Phone OTP, and Email OTP signup
    admin/page.tsx           # Verification & review moderation dashboard
    api/                     # Route handlers (schools, reviews, expenses, verifications, auth, ai)
  components/                # Client UI modules, AppShell (desktop + mobile bottom nav), icons
  lib/                       # Types, INR formatter, seed data, and local DB helper
supabase/
  migrations/
    001_initial_schema.sql   # PostgreSQL schema & RLS policies
```

---

## Privacy & Data Principles

- **DPDP Act 2023 Minimization:** No child names, photographs, birth dates, or class-section identifiers are collected or published.
- **Private by Default:** Parent verification evidence, uploaded receipts, and personal expense diary entries are never exposed publicly.
- **Source Separation:** Official tuition, parent-reported expenses, and AI-estimated figures are always labeled separately with sample sizes and confidence levels.
- **Pilot Seed Notice:** Initial data covers 5 illustrative pilot schools in Andheri West, Mumbai for development and demonstration purposes.
