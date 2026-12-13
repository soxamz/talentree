---
name: talentree-scoring
description: Design or verify Talentree matching, skill normalization, learner progress, teacher impact, reciprocity and pair time calculations.
---

# Check Talentree domain logic

Read the relevant product assumptions. For phase 4 write matching pseudocode in docs/03-matching.md first. For phase 5 write formulas in docs/04-progress.md first. During review, inspect existing definitions and identify missing ones. Keep functions pure, with weights and thresholds in src/config and explicit clocks.

## Matching

Filter self, inactive accounts, blocks and unapproved skills. Normalize aliases before deduplication. Require candidate teaching overlap with the viewer's learning goals. Keep one-way candidates eligible. Give mutual fit the highest weight. Vary one factor at a time across level and effort fit, actual overlapping minutes, language, rating and aggregate teaching effectiveness. Compare weekly intervals in a shared dated window across midnight and daylight saving changes.

Check JS versus JavaScript, repeated aliases, unknown skills, no matches, missing ratings, tiny cohorts, stable ties across pages and zero-weight configuration. Verify explanations against contributions. Never disclose individual learner outcomes.

## Learning and time

Separate each learner, goal and skill. Define normalization, missing values, baseline correction, rounding and threshold comparisons before coding. Bound the result to 0–100. Test milestone completion, self-assessment change, teacher rating, practice consistency and absent versus completed optional tasks. Verify a maximum baseline causes no division by zero. Check promotion below, at and above each threshold with and without teacher confirmation.

Use calendar-aware streak cases, duplicate days, inactivity just before and at two weeks, and resumed practice. Check that repeated events cannot duplicate badges, certificates or snapshots. Separate private notes from publishable summaries.

For a 45-minute lesson and a 30-minute return lesson, the pair's net positions must be +15 and −15 minutes. Swap roles and confirm signs reverse. Test no history, a single direction, cancelled sessions, retries and the configured nudge boundary. Keep reciprocity distinct from the raw balance.

Return fixture inputs, expected values derived independently of the implementation, observed values if run, and policy decisions that change the result.
