# VibeCheck — AI Customer Feedback & Product Insights Tracker

VibeCheck is a full-stack product feedback intelligence platform built with Next.js 15 App Router. It lets product teams capture raw customer feedback through a rich text editor or `.txt`/`.md` file upload, trigger Gemini AI analysis via a structured output pipeline, and surface automated summaries, sentiment scores, priority classifications, extracted feature requests, risks, and recommended actions — all in a single-tenant dashboard.

---

## Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Framework | Next.js 15 (App Router, Turbopack) | Server and Client Components, Route Handlers |
| UI | Material UI v9 (`@mui/material`) | Deliberate choice; original plan targeted shadcn/Tailwind but MUI was already load-bearing across all pages by the time the inconsistency was caught. A full rewrite mid-project was not justified. |
| Styling | MUI `sx` prop + global CSS (`app/global.css`) | Tailwind is present as a dev dependency but is not the primary styling mechanism |
| Database | Neon (Serverless PostgreSQL) via Prisma ORM | `prisma db push` used (no migration history); Neon chosen over SQLite for a live demo that can be shared without running a local server |
| Authentication | Custom JWT — `bcryptjs` (password hashing) + `jose` (HS256 sign/verify) | Not NextAuth. JWT stored as `httpOnly` cookie, also accepted via `Authorization: Bearer` |
| AI | Google Gemini 2.5 Flash via LangChain.js `@langchain/google-genai` | Uses `withStructuredOutput(zodSchema)` for guaranteed JSON; falls back to `MockAIProvider` on failure |
| State / Data | TanStack React Query v5 | All client-side data fetching and mutations |
| Forms | React Hook Form + Zod | Form validation and API input validation |
| Rich Text | Tiptap (editor) + react-quill-new (view/edit mode on detail page) | |

---

## Setup

### Prerequisites
- Node.js 20+
- A [Neon](https://neon.tech) PostgreSQL database (free tier works)
- A Google Gemini API key ([AI Studio](https://aistudio.google.com))

### 1. Clone and install

```bash
git clone https://github.com/Im-Jayesh/feedback-assignment.git
cd feedback-assignment
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root. The `.env.example` file lists every required variable:

```bash
cp .env.example .env
```

Then fill in the values (see table below).

### 3. Push the database schema

This project uses `prisma db push` rather than migration files. There is no `prisma/migrations` directory.

```bash
npx prisma db push
```

If successful you will see: `🚀 Your database is now in sync with your Prisma schema.`

### 4. Start the dev server

```bash
npm run dev
```

Navigate to `http://localhost:3000`. You will be redirected to `/login`. Register an account, then log in.

---

## Environment Variables

| Variable | Purpose | Required |
|---|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string with `?sslmode=require` | ✅ Required |
| `JWT_SECRET` | Secret used to sign/verify HS256 JWT tokens. Must be at least 32 characters. | ✅ Required |
| `GEMINI_API_KEY` | Google Gemini API key for AI analysis. Also read as `GOOGLE_API_KEY`. | ✅ Required for real AI |
| `GOOGLE_API_KEY` | Alias for `GEMINI_API_KEY`, read as fallback | Optional |
| `AI_PROVIDER` | Set to `"mock"` to force the keyword-heuristic mock provider. Defaults to `"gemini"`. | Optional |

> **Note:** If `GEMINI_API_KEY` is empty or `AI_PROVIDER=mock`, the system automatically switches to `MockAIProvider` without crashing.

---

## Architecture Overview

```
Browser
  │
  ├── Next.js Middleware (src/middleware.ts)
  │     JWT cookie check → redirect unauthenticated requests to /login
  │
  ├── Pages (App Router, all under src/app/)
  │     Client Components use TanStack Query hooks → call Next.js Route Handlers
  │
  └── API Layer (src/app/api/**/route.ts)
        Every route wrapped in withErrorHandler()
        Auth: getAuthenticatedUser() reads JWT from cookie or Bearer header
        Validation: Zod schemas on all POST/PUT bodies
        DB: Prisma Client singleton (src/lib/db.ts) → Neon PostgreSQL
        AI: getAIProvider() → GeminiLangChainProvider or MockAIProvider
              ↓
        LangChain withStructuredOutput(AIAnalysisSchema) → Gemini 2.5 Flash
        Results persisted to AIAnalysis + FeatureRequest rows in a Prisma transaction
```

---

## Database Design

The full schema is in [`prisma/schema.prisma`](./prisma/schema.prisma).

### Models

| Model | Purpose |
|---|---|
| `User` | Authenticated user. Stores `passwordHash` only — no plaintext. |
| `Feedback` | Core entity. Stores content, metadata, and the user-selected `category`. |
| `AIAnalysis` | One-to-one with `Feedback`. Stores all AI output including its own `category` suggestion. |
| `FeatureRequest` | Zero-to-many per `Feedback`. AI-extracted; deleted and re-created on each re-analysis. |
| `ActionItem` | Zero-to-many per `Feedback`. Has `status`, `priority`, `owner`, `dueDate`. |
| `InternalNote` | Zero-to-many per `Feedback`. Internal team comments, attributed to a `User`. |

### Why `category` exists on both `Feedback` and `AIAnalysis`

`Feedback.category` is the **user-assigned** category, set at submission time. It is always present.

`AIAnalysis.category` is the **AI-suggested** category, computed when "Run AI Analysis" is triggered. It may differ from the user's selection. The detail page surfaces an "Apply AI suggestion" button when the two values diverge, letting the user accept or ignore the AI's classification.

This separation prevents the AI from silently overwriting user intent. The `AIAnalysis.category` field was absent from the initial schema and was added after a manual audit caught the omission.

---

## API Route Overview

All routes require a valid JWT. All errors return `{ error: { message, code } }` — no stack traces leak to clients.

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Create account, hash password (bcrypt cost 12), issue JWT cookie |
| `POST` | `/api/auth/login` | Verify password, issue JWT cookie |
| `POST` | `/api/auth/logout` | Clear JWT cookie |
| `GET` | `/api/auth/me` | Return current authenticated user |
| `GET` | `/api/feedback` | List feedback with pagination, full-text search, and filters |
| `POST` | `/api/feedback` | Create feedback. Accepts JSON or `multipart/form-data`. File upload validates `.txt`/`.md`, max 1MB |
| `GET` | `/api/feedback/[id]` | Get single feedback with all relations |
| `PUT` | `/api/feedback/[id]` | Update feedback fields |
| `DELETE` | `/api/feedback/[id]` | Delete feedback and all cascading relations |
| `POST` | `/api/feedback/[id]/analyze` | Trigger AI analysis. 25s timeout guard. Idempotent upsert. |
| `GET` | `/api/feedback/[id]/notes` | List internal notes |
| `POST` | `/api/feedback/[id]/notes` | Create internal note |
| `PUT` | `/api/notes/[id]` | Update note content |
| `DELETE` | `/api/notes/[id]` | Delete note |
| `GET` | `/api/actions` | List action items with filters |
| `POST` | `/api/actions` | Create action item |
| `PUT` | `/api/actions/[id]` | Update action item |
| `DELETE` | `/api/actions/[id]` | Delete action item |
| `GET` | `/api/dashboard` | Aggregated metrics + recent activity |
| `GET` | `/api/insights` | Full analytics: breakdowns by sentiment, category, source; top feature requests; open actions; risk list |

---

## Authentication Approach

Custom JWT was chosen over NextAuth for two reasons:

1. **Scope.** NextAuth introduces session adapters and database tables that are overhead for a single email/password provider. The full auth surface here is four route handlers and one middleware file.
2. **No OAuth requirements.** The spec required email/password only. NextAuth's main value is OAuth provider management.

**Implementation:**
- `bcrypt.hash(password, 12)` at registration; `bcrypt.compare()` at login
- Tokens signed HS256 via `jose.SignJWT`, 7-day expiry, stored as `httpOnly; SameSite=Lax` cookie
- Edge middleware verifies the cookie on every protected path request
- Each API route calls `getAuthenticatedUser()`, which verifies the JWT and does a live DB lookup to confirm the user exists

---

## AI Integration

### Flow

1. `POST /api/feedback/[id]/analyze` is called
2. `AIAnalysis` row upserted to `status: PROCESSING`
3. `getAIProvider()` returns `GeminiLangChainProvider` (or `MockAIProvider` if no key)
4. `model.invoke([SystemMessage, HumanMessage])` called — `model` is `ChatGoogleGenerativeAI.withStructuredOutput(AIAnalysisSchema)`
5. Gemini returns a JSON object validated against the Zod schema at the LangChain layer
6. Results written in a Prisma transaction: `AIAnalysis` updated, existing `FeatureRequest` rows deleted, new ones created
7. On any failure (timeout, parse error, API error), status set to `FAILED` and error stored for display

### Anti-hallucination guardrails

- **`featureRequests` must be `[]`** unless the customer explicitly requested a new capability. Bug reports and positive feedback must not generate feature requests.
- **`UNDETERMINED`** is a valid enum value for `sentiment`, `feedbackType`, and `priority`. For vague or non-committal submissions ("fine I guess"), the model returns `UNDETERMINED` rather than guessing.

### Provider interface

```typescript
export interface AIProvider {
  analyze(content: string): Promise<AIAnalysisOutput>;
}
```

`GeminiLangChainProvider` and `MockAIProvider` both implement this interface. `getAIProvider()` selects based on `process.env.AI_PROVIDER` and key presence. The Gemini provider uses `MockAIProvider` as an internal fallback — if structured output parsing fails, it logs a warning and returns a mock result rather than a 502.

---

## Assumptions Made

- **File upload:** Only `.txt` and `.md` files are supported (max 1MB). PDF and DOCX are not implemented.
- **Category at creation:** Users set `category` at submission. The AI suggests its own classification separately. There is no "AI-only" assignment — the user's value is always present.
- **No feedback similarity:** No deduplication, clustering, or embedding-based matching.
- **Single tenant:** All authenticated users share the same dataset. No per-workspace isolation.
- **Database:** Neon PostgreSQL used (not SQLite) for a shareable live demo. `prisma db push` used instead of migrations — no migration history needed for a single-environment demo.

---

## Features Completed

- [x] Registration and login (email/password, bcrypt, JWT, httpOnly cookie)
- [x] Route-level auth guard (Next.js edge middleware)
- [x] Submit feedback with rich text editor (Tiptap)
- [x] File upload for `.txt` and `.md` feedback (max 1MB, type validated server-side)
- [x] Full feedback CRUD
- [x] Feedback list with pagination (8 per page)
- [x] Full-text search (title, customer name, email, content)
- [x] Filters (category, status, source, AI sentiment, AI priority)
- [x] Inline category/status editing on detail page
- [x] Gemini AI analysis (summary, sentiment, feedbackType, priority, productArea, keyInsights, risks, recommendedActions)
- [x] AI category suggestion with "Apply AI suggestion" button when AI and user classifications differ
- [x] AI analysis status lifecycle (PENDING → PROCESSING → COMPLETED / FAILED)
- [x] 25-second timeout guard on AI requests
- [x] Structured output via `withStructuredOutput` + Zod (no prompt-parsing)
- [x] `MockAIProvider` keyword-heuristic fallback
- [x] AI-extracted feature requests (per-analysis, re-generated on re-run)
- [x] Action item management (create, update, delete, status/priority/owner/dueDate)
- [x] Internal notes (create, edit, delete)
- [x] Dashboard aggregated metrics
- [x] Product Insights page (breakdowns, top feature requests, open actions, risk list)
- [x] Dark/light theme via cookie-based ThemeContext

---

## Features Not Completed

- [ ] PDF and DOCX file upload support
- [ ] Feedback similarity / deduplication (no embeddings or clustering)
- [ ] CSV export (`enableExportCsv` feature flag exists but the export function is not implemented)
- [ ] Kanban/board view (`enableKanbanBoard` feature flag exists but the view is not built)
- [ ] API rate limiting (no per-IP or per-user request throttling)
- [ ] Prisma migration history (`prisma/migrations` is absent)
- [ ] Email notifications or webhooks on status changes
- [ ] Multi-tenant workspace isolation

---

## Known Limitations

- **MUI prop deprecation:** MUI v9 removed `InputProps` in favour of `slotProps.input`. Some TextField usages use the old prop, causing TypeScript errors (does not break runtime). Requires a mechanical prop migration.
- **Neon connection noise:** Neon's serverless pooler drops idle connections. Prisma logs `Error { kind: Closed }` in development. Not application errors — Prisma reconnects automatically.
- **JWT secret fallback:** If `JWT_SECRET` is not set, the code falls back to a hardcoded string. Any deployment without an explicit `JWT_SECRET` is insecure.
- **`rawResponse` stored as JSON string:** The full Gemini response is serialized to a string column, not a native JSONB column. Makes server-side querying harder.
- **No token refresh:** JWT is valid for 7 days with no rotation or revocation mechanism.

---

## Future Improvements

- **API rate limiting** — per-user request throttling via an in-memory or Redis store
- **Prisma migrations** — replace `db push` with a proper migration history for production deployments
- **Embedding-based feedback similarity** — use Gemini embedding API to cluster semantically related submissions
- **Expanded file upload** — PDF (via `pdf-parse`) and DOCX (via `mammoth`) extraction
- **Refresh token rotation** — short-lived access tokens with sliding refresh
- **Multi-tenant workspaces** — scope all data to a `Workspace` model
