---
name: talentree-verify
description: Audit Talentree phase completion, validate no-money protections and prepare reproducible test, release or clean-checkout evidence.
---

# Verify a Talentree phase

Use the active phase row in docs/delivery-review.md and command table in AGENTS.md. Inspect package.json and the lockfile before choosing commands. For analysis-only requests report gaps without installing, migrating or building.

1. Identify the revision and working changes under test. Mark each check passed, failed, blocked or unrun. A starter without a test script has no test result.
2. For implementation run the common and phase-specific checks. Use disposable local PostgreSQL for migration, seed and integration work. Confirm the database target without exposing credentials. Repeat a seed and inspect relationships as well as row counts.
3. From phase 3 verify tests/no-money.guard.test.ts covers schema models and package declarations, including development dependencies and aliases. Exercise prohibited fixtures such as Wallet, Invoice, Subscription, Stripe, Razorpay and PayPal. Check legitimate TimeLedger and chat-filter language for false positives. Never install a payment SDK to test detection.
4. For APIs test malformed input, unauthenticated access, cross-account reads and writes, blocked users, retries and valid behavior. Confirm rejected requests leave protected state unchanged. Inspect response fields and events as well as status codes.
5. From phase 8 use separate browser contexts, a controllable clock and observable persistence after refresh. Prove a message appears without reload and the learner's score changes after check-in. Distinguish local adapters from live provider tests.
6. At release reproduce the README from a fresh checkout. Compare CI steps against local results and identify any manual external checks. Exclude secrets, real messages and private screenshots from evidence.

Return a table of command or scenario, environment, outcome, evidence and remediation owner. Call out the earliest incomplete phase and rerun affected checks after fixes.
