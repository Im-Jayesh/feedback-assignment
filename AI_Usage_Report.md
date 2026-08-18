# AI Usage Report

## 1. AI Tools Used
During the development of **VibeCheck** (formerly Notion Feedback), the following AI tools were utilized:
1. **Google Gemini 3.1 Pro (High)**: Used for architecture planning, component scaffolding, design system creation, debugging (e.g., Prisma schema, JWT middleware), and executing codebase-wide styling refactors.
2. **Google Gemini 1.5 Flash**: Integrated into the actual application (via `@langchain/google-genai`) to power the Product Intelligence engine (Sentiment Analysis, Feature Request Extraction, Categorization, and Action Item Recommendations).

## 2. How Each Tool Was Used
### Code Generation & Scaffolding (Gemini Pro)
- **Database & Auth**: Assisted in writing the `schema.prisma` file, specifically configuring the one-to-many relationships between Feedback, Actions, and Notes. Also helped architect the `middleware.ts` for edge-compatible JWT validation using `jose`.
- **UI/UX Styling**: Used heavily to execute a precise visual overhaul. I prompted the model to refactor Material UI components to mimic a "Shadcn UI" minimalist aesthetic (flat colors, pure white/black, 0.5rem radius, removing drop shadows).
- **Rich Text Editor**: Guided the dynamic import setup and integration of `react-quill` in a Next.js App Router environment to avoid SSR document errors.

### Application Logic (Gemini Flash via LangChain)
- The application uses `Gemini 1.5 Flash` to process raw customer feedback. The prompt was strictly structured using `zod` (`.withStructuredOutput`) to guarantee that the LLM returns JSON matching the TypeScript interfaces exactly.

## 3. Important Prompts
**For Application Logic (LangChain Prompt):**
```
You are an expert Product Manager AI. Analyze the following customer feedback.
Rules:
1. DO NOT fabricate information. If a field cannot be determined, use null/empty.
2. Ensure the response strictly matches the provided JSON schema.
3. Extract explicit feature requests with rationale.
...
Feedback: {feedbackContent}
```

**For Development Assistance (Styling Refactor):**
```
Fully uninstalling Material UI and migrating to Shadcn would require rewriting the entire frontend. Instead, I want you to style our current MUI components to perfectly match the Shadcn aesthetic (pure black/white, 1px subtle gray borders, `0.5rem` radius, flat design, no heavy drop shadows). Update `palette.ts`, `global.css`, and `AppButton.tsx`.
```

## 4. What Was Changed Manually
- **Environment Variables & Neon Configuration**: Setting up the actual Neon PostgreSQL connection string and Gemini API keys manually in `.env.local` to ensure security.
- **Dependency Conflicts**: Manually overriding NPM dependency resolutions (`--legacy-peer-deps`) when integrating `react-quill` alongside React 19.
- **Strict Formatting & Final Polish**: Manual adjustments to CSS spacing, scrollbars, and ensuring the `<PageTransition>` framer-motion wrapping performed smoothly without causing DOM hydration errors.
