# Talentree contributor guide

Teach what you know. Learn what you love.

Talentree (`talentree`) connects people who teach each other for free. Read [the product plan](docs/01-product-plan.md) for assumptions and [the delivery review](docs/delivery-review.md) for phase dependencies. The current assignment covers analysis, agent rules and skills only. A later implementation request can activate the roadmap. A plan or skill invocation alone never authorizes building pages, deploying or contacting people.

## Product constraints

- No money between users, ever. Exclude paid sessions, tips, subscriptions, purchasable credits, payment SDKs and financial models. Measure time and learning. Protect schema and dependency changes with `tests/no-money.guard.test.ts` from phase 3. Keep this exact acknowledgment in onboarding and guidelines — “Talentree is free. Never pay or ask for payment.”
- Keep contact details out of all pre-acceptance surfaces including free text, media, events and exports to other people. Only accepted participants can chat, schedule and access the session room. Recheck blocks, suspensions and ownership on the server. Public progress requires the learner's consent.
- Use Talentree consistently in UI, metadata, email and docs. Keep the fixed stack in the delivery review. Justify any deviation in one line in `docs/02-architecture.md`. Prefer free tiers. Commit only placeholder values in `.env.example`, never secrets or personal data.

## Repository and commands

The baseline has App Router in `src/app`, reusable UI in `src/components` and utilities in `src/lib`. Planned additions are pure domains in `src/lib`, tunable weights in `src/config`, server services and providers in `src/server`, schema, migrations and seed in `prisma`, suites in `tests` and CI in `.github/workflows`. Keep this guide current when paths or scripts change.

| Operation | Current starter | Implementation target |
| --- | --- | --- |
| Install | `bun install --frozen-lockfile` | `npm install` then `npm ci` on clean checkouts |
| Develop / build | `bun run dev`, `bun run build` | `npm run dev`, `npm run build` |
| Lint / format | `bun run lint`, `bun run format` (Biome) | `npm run lint`, `npm run format` (ESLint, Prettier) |
| Typecheck / unit and integration | No scripts | `npm run typecheck`, `npm run test` |
| Browser | No script | `npm run e2e` |
| Local database | No scripts | `npm run db:migrate`, `npm run db:seed` |

## Engineering and teamwork

- Use strict TypeScript, small modules and validated Zod inputs. Keep I/O outside domain functions. Inject time and explain matching and progress formulas in comments. Cover logic with unit tests and each endpoint with validation and authorization tests. Avoid dead code, placeholders and unfinished features.
- Check the working tree first. Identify the active phase, its owner, shared contracts and disjoint write paths. Coordinate before editing another owner's files. Preserve unrelated changes. Delegation requires authorization. Return changed paths, contract changes, evidence, risks and next owner.
- For implementation, finish phases in order. Run typecheck, lint and tests every phase, plus build from phase 6 and the phase-specific checks in the delivery review. Fix failures before a conventional commit per phase. Stage only owned changes. Honor an explicit `PAUSE_AFTER_EACH_PHASE=true`. Never mark a skipped check as passed.

## Local skills

Read the corresponding file directly if discovery is unavailable.

- [$talentree-grill](.agents/skills/talentree-grill/SKILL.md) challenges requirements and records decision options.
- [$talentree-coordinate](.agents/skills/talentree-coordinate/SKILL.md) assigns file ownership and plans handoffs.
- [$talentree-exchange](.agents/skills/talentree-exchange/SKILL.md) checks lifecycle, authorization and disclosure.
- [$talentree-scoring](.agents/skills/talentree-scoring/SKILL.md) checks matching, progress and time accounting.
- [$talentree-verify](.agents/skills/talentree-verify/SKILL.md) collects phase and release evidence.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
