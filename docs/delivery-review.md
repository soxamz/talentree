# Talentree delivery review

Planning only. No implementation phase has passed. See the [product plan](01-product-plan.md) for the intended user journey and proposed decisions. [AGENTS.md](../AGENTS.md) defines shared rules and commands.

## Baseline

The repository has a Next.js 16.5.1 starter, strict TypeScript, Tailwind 4, a shared button, Bun 1.4.5 and Biome. There is no application database, authentication, CI workflow or test suite. The starter enables cache components and partial prefetching. Review personalized reads and cached payloads for account isolation before building any private routes. The current ignore pattern covers all environment files, including the requested example.

## Delivery sequence

Each row is a future assignment. The phase owner integrates and runs the common checks in AGENTS.md plus the evidence below. Keep future work separate from the current phase.

| Phase | Accountable role and deliverable | Evidence to hand off |
| --- | --- | --- |
| 1 | Foundation owner reconciles Bun and Biome with npm, ESLint and Prettier, keeps one agreed lockfile, adds Vitest, Playwright, GitHub Actions, safe environment example, product plan and text wireframes in docs/wireframes.md. | Clean install, lint, typecheck, meaningful passing test, example tracked while secrets stay ignored. Preserve existing user lockfile edits during migration. |
| 2 | Architecture owner writes docs/02-architecture.md with Mermaid, stack, folders, provider contracts, dev adapters and cost estimates. | Contract tests for delivery, connection cleanup, room creation and rate windows. Document assumptions at 1k, 10k and 100k users. |
| 3 | Data owner delivers PostgreSQL schema, Prisma migration, repeatable synthetic seed and tests/no-money.guard.test.ts. | Run npx prisma validate, migrate and seed a disposable database. Verify 30+ varied accounts, reciprocal and missing matches, requests, sessions, check-ins, snapshots and guard failures on prohibited fixtures. |
| 4 | Matching owner writes docs/03-matching.md pseudocode first, then normalization, ranking, explanations and config. | Fixed-clock fixtures cover every signal, ties, empty sets, aliases, timezone boundaries and unfair ranking of newcomers. |
| 5 | Learning owner writes docs/04-progress.md formulas and pseudocode first, then progress and ledger functions. | Boundary tests for all score terms, level confirmation, stalls, streaks, awards, reciprocity and time conservation. |
| 6 | API owner integrates Auth.js, all services below, production adapters, filters and docs/05-api.md. | PostgreSQL integration tests for allowed, malformed, unauthorized, conflicting and retried operations. Build required here and thereafter. |
| 7 | Frontend owner uses agreed wireframes and real API contracts for all screens, Recharts, responsive themes, rings, bars, lists, timeline, tooltips and skeletons. | Test keyboard and mobile navigation, accessible labels, chart alternatives, contrast and all empty, denied and loading states. |
| 8 | Integration owner connects live channels, timed Jitsi embed, reminders, calendars and feedback. | Playwright with two isolated accounts from signup and onboarding through matching, request, acceptance, live chat, scheduling, check-in and changed progress. Verify pre-acceptance denials. |
| 9 | Release owner completes coverage, docs/06-security.md, GitHub Actions, README setup, environment, troubleshooting and Vercel deployment guide. | Follow only README in a clean checkout with disposable PostgreSQL. Install, migrate, seed, run, lint, typecheck, test, build and run e2e. Report any external dependencies left unverified. |

## Boundaries and integration decisions

Use Next.js App Router and strict TypeScript. Keep server-side reads and writes behind authorization-aware services. Validate path, query and body inputs with Zod, derive identity from Auth.js and return consistent errors. Choose bcrypt or Argon2 for passwords and support Google. Resolve account linking explicitly and distinguish Auth.js session storage from the learning Session model.

| API family | Records and relationships | Failure to design out |
| --- | --- | --- |
| Identity, onboarding, profile, autocomplete | User, Profile, Skill with synonyms and approval state, UserSkillTeach, UserSkillLearn, Availability | Account takeover via unverified email linking, exposed contact fields, unapproved aliases entering ranking |
| Matches and requests | Indexed skill joins, MatchRequest with proposal revision, parties, times, expiry and separate swap lifecycle | Ranking only a page of candidates, duplicate active pairs, stale acceptance |
| Conversations and notifications | One Conversation per acceptance, ordered Message and per-user Notification | An unauthorized listener, duplicate delivery or a stale notification exposing private text |
| Sessions, invite, reminders, review | Session with scheduledAt, videoRoomUrl, status and durationMinutes, Review unique per author and session | Double booking, leaked room URL, reminders for cancelled calls, review before attendance |
| Shared learning and history | LearningGoal with learner, teacher and skill, Milestone, SkillAssessment, SessionCheckin, ProgressSnapshot, TimeLedger, Badge, Certificate | Mixed directions, duplicated hours, forged teacher ratings, publicly exposed notes |
| Safety, admin and privacy | Report, directional Block enforced both ways, moderation decisions, export and deletion across all linked records | Admin scope creep, retained public certificates, third-party data in exports, orphaned jobs |

Index both skill directions, pending deadlines, request inboxes, message cursors, scheduled reminders and goal histories. Use stable pagination, bulk projections and precomputed aggregates where needed. Check query counts with realistic data. Write decisions and durable delivery records together. Retry downstream work with a unique event key. An email outage must not undo an acceptance.

## Provider contracts to settle in phase 2

| Interface | Local and hosted target | Required proof |
| --- | --- | --- |
| RealtimeProvider | In-memory SSE locally, Pusher Channels in production | Authorize private channels, reconnect using persisted cursors, revoke access after block. Prefer minimal invalidation events and authorized refetch. |
| VideoProvider | Jitsi by default with a replaceable Daily adapter boundary | Generate opaque per-session rooms. Gate join by current state, participant and server time. Test direct access outside Talentree before claiming room-level privacy. |
| Mailer | Redacted dev console, Resend for hosted mail | Use Talentree branding and private deep links. Test deduplication, retries and recipient isolation. |
| RateLimiter | In-memory locally, Upstash Redis in hosted environments | Test per-identity and per-origin limits, expiry and outage behavior. Avoid assuming a shared process across requests. |

Target Vercel and managed PostgreSQL on Neon or Supabase. Budget using active users, concurrent connections, event fan-out, reminder frequency, email volume, stored histories, database compute and egress. Verify current quotas and scheduled-job cadence when estimating. Infrastructure costs stay entirely separate from user exchanges.

## Cross-team acceptance cases

1. Mira sends Jo a note with a phone number. Reject the disclosure before persistence or delivery. A neutral replacement can be sent. Neither a third user nor a cached response can expose the request.
2. Jo counters while Mira cancels. Only a valid revision wins. If accepted later, create one conversation and notify each intended recipient once. A proposed time alone never grants room access.
3. Jo blocks Mira during a chat. New sends, old channel access, calendar links and future reminders must respect the block. Check what already distributed information cannot be recalled.
4. A completed lesson produces two check-ins in either order. Only the learner may publish progress. Replaying the last submission changes neither counted minutes nor award count.
5. A user requests export then deletion. Verify their own progress is included, private partner data is excluded, active sessions are revoked, public links are withdrawn and queued delivery is suppressed. Document treatment of shared records and backups before release.
