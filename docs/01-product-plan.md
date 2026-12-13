# Talentree product plan

Teach what you know. Learn what you love.

Talentree helps people find a compatible partner, agree on an exchange and see what each person learned. Success means both people can point to a skill they practiced and time they contributed. No money changes hands.

## People and outcomes

| Persona | User story | Observable outcome |
| --- | --- | --- |
| Mira, guitarist learning Python | I want to find someone available after work who wants guitar lessons. | I see the next overlapping slot in my timezone and understand the match percentage. |
| Jo, Python teacher with a rotating shift | I want to propose a different time without disclosing contact details. | Mira can accept the revised offer. The old offer cannot be accepted. |
| Noor, a first-time teacher | I want a fair chance without reviews and control over my learning record. | Missing ratings are neutral. I can keep progress private while sharing it with my partner. |
| Riya, moderator | I want to resolve reports and duplicate skill suggestions. | I can inspect relevant evidence, record an action and merge aliases without general inbox access. |

## Walkthrough and screen inventory

1. Home explains free exchange. Sign up or log in with passwords or Google. Onboarding targets under two minutes. Collect a name, photo, short bio, timezone, languages, teach levels, current and target learn levels, weekly windows and guidelines acknowledgment. Measure actual completion time during usability testing.
2. Matches ranks eligible partners. Filter by skill, language, availability and rating. View profile shows mutual skills, local overlap, bio, rating, reciprocity and opted-in progress. A missing skill enters moderation through autocomplete.
3. Requests shows inbox, sent history, proposed times, optional note, expiry and whose turn it is. In-app and email notifications link back to the current decision. Acceptance opens Chat and Sessions. The pair agrees on goals.
4. Sessions offers scheduling, reminders, calendar downloads, Google Calendar and a timed video room. Afterward each participant can review the other. The learner logs learning, confidence and next steps. The teacher records observations and confirms baseline or level changes.
5. Progress shows private history per skill, shared goals, milestones, confidence, levels, streaks, time balance, badges, certificates and aggregate teacher impact. Participants can continue, complete or end an exchange.
6. Profile manages skills, availability, visibility, export and deletion. Guidelines, block and report are accessible from relevant screens. Admin handles taxonomy, reports and suspensions.

Global navigation uses Home, Matches, Requests, Chat, Sessions, Progress and Profile. Notifications link to authorized destinations. Future text wireframes must cover the screens above, mobile and desktop layouts, light and dark themes, keyboard focus, WCAG AA contrast, loading, empty, error and denied states before UI work begins.

## Scope

The MVP includes all six steps, fair time tracking, moderation, contact protection, automatic expiry, both notification channels and the provider integrations in the [delivery review](delivery-review.md). Optional practice evidence must have defined scoring behavior even when absent. Later possibilities include a curated quiz library, group exchanges and a Daily adapter. No future tier may introduce user payments.

## Decisions under review

These working assumptions make the plan testable. They have no effect on the starter. Revisit each before its first dependent phase.

| Question and failure case | Proposed default | How to check it |
| --- | --- | --- |
| Can a one-way match start if Jo wants nothing Mira teaches? | Allow a clearly labeled one-way request with explicit acceptance and no implied debt. Prefer mutual matches. | Show the missing direction before sending. Never invent a return lesson or a transferable balance. |
| Who teaches during a two-way swap? | Store a goal per learner and skill. Start with one teaching direction per session. Schedule a second session for the return direction. | A 45-minute Python lesson and 30-minute guitar lesson leave Jo 15 minutes ahead in teaching. Splitting one call needs explicit time segments if supported later. |
| What constitutes attendance? | Treat scheduled duration as a plan. Require both participants to confirm actual minutes before counting time. Leave disputed minutes pending. | Retrying confirmation, skipping a call or entering only a review cannot increase hours. |
| Can a counteroffer be self-accepted? | Only the current proposal's recipient may accept. Keep the original requester separate. Expire after seven days from creation, even after a counter. | Race two decisions and reject stale revisions, including at the exact deadline. |
| Can a profile photo or public review bypass privacy? | Use controlled avatars or reviewed uploads and screen all public text. Keep raw contact fields private even after acceptance unless explicitly shared. | Check aliases, bios, reviews, filenames, URLs and cached previews. Automated filtering alone cannot guarantee that embedded contact details stay hidden. |
| Can closing a swap erase progress? | End future interactions, keep each person's own record and restrict partner access. Allow outstanding feedback for completed sessions unless blocked. | Reopen a stale room link and export each account separately. Define retention of report evidence before launch. |
| Can a teacher inflate outcomes? | Separate learner confidence from teacher assessments. Require teacher confirmation for promotion. Use aggregate improvement with a minimum sample and neutral fallback. | One exceptional review cannot reveal a single learner's gain or dominate ranking. |

## Risks to review early

- **Supply and fairness.** A new community may have few reciprocal pairs. Track mutual availability, acceptance, first completed exchange and hours in each direction. Offer broader filters without silently relaxing a user's constraints.
- **Trust and safety.** Repeated solicitation, false warnings, ban evasion and pressure to leave the platform require moderation history and a review path. Set age eligibility, safeguarding policy and evidence retention before opening registration to the public.
- **Privacy and measurement.** Keep notes private by default. Report aggregate completion, return sessions and learning gains separately from report rates. Avoid collecting raw chat, contact data or assessment text in analytics.
- **Operational reliability.** Validate video access, reminder delivery, database concurrency and provider limits on the deployment target. A public room URL can be copied. Treat strict meeting admission as an unresolved launch risk until tested.
