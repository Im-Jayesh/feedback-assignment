# Notion Feedback — AI Customer Feedback & Product Insights Tracker

An enterprise-grade, full-stack product intelligence platform built with **Next.js 15 App Router**, **Neon Cloud PostgreSQL**, **Prisma ORM**, **LangChain.js + Google Gemini AI**, and a minimalist **Notion-inspired monochrome design system**.

---

## Key Features

1. **Custom Authentication & Session Management**:
   - Secure password hashing with `bcryptjs` (salt cost 12).
   - JWT tokens generated with `jose` stored in `httpOnly`, `sameSite=lax` secure cookies (`auth_token`).
   - Next.js `middleware.ts` safeguarding all application routes (`/dashboard`, `/feedback`, `/actions`, `/insights`).
   - Pre-seeded admin account: `admin@notionfeedback.io` / `admin123456`.

2. **Full Feedback CRUD & File Upload**:
   - Form-based feedback submission with React Hook Form + Zod type-safe validation.
   - Text file upload (`.txt` & `.md`, max 1MB) with server-side text extraction.
   - Full search across title, customer name/email, and content.
   - Central tracker with multi-filtering across Category, Sentiment, Priority, Status, and Source channel.

3. **Gemini AI Intelligence Suite (via LangChain.js)**:
   - **Structured Output Extraction**: Summary, operational category, feedback type, sentiment scoring, priority recommendation, module identification, key takeaways, feature requests, and risk logs.
   - **Hallucination & Uncertainty Guardrails**:
     - Strict non-fabrication rule: returns empty array (`[]`) for feature requests if none was explicitly asked by customer.
     - Ambiguity protection: returns `UNDETERMINED` for confidence gaps rather than guessing.
     - Fallback engine: `GeminiLangChainProvider` with automatic fallback to deterministic keyword-driven `MockAIProvider`.
   - **Actionable AI**: 1-click conversion of AI-recommended next steps directly into assigned action items.

4. **Cross-Feedback Action Items & Internal Notes**:
   - Add, edit, delete, and toggle action items between `OPEN`, `IN_PROGRESS`, `BLOCKED`, and `COMPLETED`.
   - Global `/actions` tracker across all customer feedback records.
   - Private internal team notes with author attribution and relative timestamps.

5. **Live Dashboard & Product Insights Analytics**:
   - Server-side aggregated metrics computed directly from Neon PostgreSQL.
   - Visual distribution breakdowns by Category, Sentiment tone, and Source channel.
   - High-priority escalation lists and most requested features feed.

6. **Notion-Style Minimalist Design**:
   - Pure white background (`#ffffff`), crisp neutral borders (`#e5e7eb`), and deep charcoal/black typography.
   - Minimalist status chips, Notion-style callout blocks, and responsive layouts across mobile, tablet, and desktop viewports.
   - Theme toggle supporting Notion dark mode (`#191919` canvas, `#202020` card surfaces).

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 15.5 App Router + React 19 + TypeScript |
| **Database & ORM** | Neon Cloud PostgreSQL + Prisma ORM (v6.4) |
| **AI Engine** | LangChain.js (`@langchain/google-genai` with `gemini-2.5-flash`) |
| **State & Fetching** | TanStack Query v5 with Structured Query Key Factories |
| **Forms & Validation** | React Hook Form + Zod DTO validation |
| **Styling & Components**| Tailwind CSS + Material UI v7 custom Notion theme |

---

## Environment Configuration

Create a `.env.local` file in the root directory:

```env
DATABASE_URL="postgresql://neondb_owner:npg_X5FNrMf3BthG@ep-sparkling-glade-auwot8uc-pooler.c-10.us-east-1.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="e9c5f812a149b0682dc21bf97e59d997d9e2621743f550974cfc1f3ce17f9e80"
GEMINI_API_KEY="your-gemini-api-key"
GOOGLE_API_KEY="your-gemini-api-key"
AI_PROVIDER="gemini"
```

---

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Sync Database Schema & Seed Data**:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Run TypeScript Verification**:
   ```bash
   npm run typecheck
   ```

---

## Demo Credentials

- **Admin Email**: `admin@notionfeedback.io`
- **Password**: `admin123456`

---

## Engineering Decisions & AI Hallucination Strategy

1. **Structured Outputs over Unstructured Prompts**:
   Using LangChain's `.withStructuredOutput(AIAnalysisSchema)` ensures that the model outputs strictly conform to the Zod schema. If the model returns malformed JSON, Zod validation catches it before database persistence.

2. **Idempotent Analysis Pipeline**:
   The `/api/feedback/[id]/analyze` endpoint marks the record as `PROCESSING`, executes the AI provider inside a 25-second timeout, and uses a database transaction to write the completed analysis and update extracted feature requests atomically. On any failure, status is transitioned to `FAILED` with an actionable `errorMessage`, enabling users to click "Retry Analysis".

3. **No Hallucinated Feature Requests**:
   The system prompt explicitly commands the model to return an empty array if the feedback is merely a bug report or positive feedback without new feature demands.
