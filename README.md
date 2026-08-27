# Skaling Outreach Agent

Evidence-first outreach operations built with Next.js, TypeScript, Supabase, OpenAI, and Netlify. The application defaults to manual/approval mode and never treats unknown evidence as verified.

## What works

- Premium responsive dashboard with explicit integration and empty states.
- Deterministic hard-filter qualification, follower boundaries, deduplication, suppression checks, sequence-stop logic, and financial scenarios.
- Server-only model-agent wrapper for ten specialized agent types. Prompts prohibit invented facts and API calls use `store: false`.
- Supabase production schema for the full prospect-to-pipeline lifecycle, indexes, constraints, ownership RLS, and private-by-default anonymous access.
- Idempotent daily job enqueue endpoint and Netlify scheduled function (05:00 UTC).
- Dynamic, noindex prospect microsite route at `/p/[slug]`.
- Health, qualification, and scheduled-job APIs with input/auth validation.

## Local setup

1. Install Node.js 22 and run `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Create a Supabase project and apply `supabase/migrations/20260827000100_initial_schema.sql` in the SQL editor or with the Supabase CLI.
4. Add the Supabase URL, publishable key, and service-role key. The service-role key is server-only.
5. Add either `OPENAI_API_KEY`, or deploy once on Netlify, enable AI Gateway, and use the injected `OPENAI_BASE_URL`.
6. Generate a random `CRON_SECRET` of at least 24 characters.
7. Run `npm run dev` and open `http://localhost:3000`.

## Architecture

- `src/app`: App Router UI, APIs, and dynamic prospect pages.
- `src/lib/domain.ts`: deterministic business rules kept separate from model judgment.
- `src/lib/agents.ts`: centralized model transport for specialized agents.
- `supabase/migrations`: schema, RLS, indexes, lifecycle data, jobs, and auditing.
- `netlify/functions`: scheduled orchestration. The scheduled function only enqueues durable work; workers should process jobs in bounded batches.

## Deployment

1. Push this repository to GitHub/GitLab/Bitbucket.
2. In Netlify, import the repository. Netlify detects Next.js through OpenNext.
3. Set all secrets from `.env.example` in Netlify environment variables; never commit them.
4. Enable Netlify AI Gateway if not using a direct OpenAI API key.
5. Deploy. Scheduled functions run only on published deploys.
6. Verify `/api/health`, login/RLS behavior, and the scheduled function logs.

## Operational safeguards

- Instagram sending is manual unless a supported official integration is configured: Copy DM, Open Instagram, Mark Sent.
- Important replies are drafted, not auto-sent.
- A real reply cancels pending sequence steps. Unsubscribe requests create suppression records.
- Suppressed prospects cannot enter active outreach.
- Revenue and projections are always labeled by evidence status or scenario; no guarantees are generated.
- Candidate sources must be public and compliant; do not bypass authentication, CAPTCHA, robots, or platform protections.

## Extending

- Research source: create a bounded adapter that returns normalized prospects plus URL, retrieval time, confidence, and evidence summary.
- Email provider: implement `sendEmail`, `getReplies`, `syncThread`, and `stopSequence`; keep tokens server-side and map provider events into `outreach_events`.
- ICP and targets: store overrides in `application_settings` and `daily_targets`; hard filters remain deterministic.
- Prompts: create versioned rows in `prompt_versions`; only one ACTIVE version per agent should be selected by the worker.

## External requirements

Actual daily discovery, model research, email delivery/reply sync, authentication, and persistent processing require configured Supabase, OpenAI/AI Gateway, compliant research sources, an email provider, and a published Netlify site. The repository does not claim those integrations are live until credentials are present and verified.
