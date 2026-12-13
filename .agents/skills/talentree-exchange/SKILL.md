---
name: talentree-exchange
description: Analyze or test Talentree request transitions, participant permissions, moderation, chat, session access and data disclosure across channels.
---

# Trace an exchange

Read docs/01-product-plan.md for proposed policies and inspect current contracts. Start with an actor-by-state matrix. Include anonymous, sender, recipient, outsider, blocked or suspended account and scoped moderator. Derive roles from stored relationships.

| State | Check |
| --- | --- |
| Discovery or pending | Expose a safe projection. Check free text, avatar content, HTML payload, metadata, logs, notification previews and invitations for contact leaks. Deny chat, scheduling and room access. |
| Countered proposal | Preserve original parties and revision. Verify who can respond, cancel and expire. Test simultaneous responses at the deadline using server time. |
| Accepted and active | Create one conversation transactionally. Authorize all reads, writes, live channel subscriptions and reconnects. Tie each goal and session to the same participants. |
| Declined, cancelled or expired | Reject stale accept and join attempts. Check status history and pending delivery jobs. |
| Completed or ended | Apply the agreed history and feedback policy separately from permission to initiate new sessions. Check revocation of shared links. |
| Blocked, suspended or deleted | Override ordinary participation. Test existing connections, stale browser tabs, jobs and both directions of the relationship. Keep reporting available where appropriate. |

Trace one operation through validation, rate limit, authorization, write, event, delivery and retry. Test mismatched parent and child IDs. Verify denials produce no unintended writes or broadcasts. Allow intentional safety records such as warnings. Check profanity, money requests, UPI and bank details, obfuscation, repeat offenses and benign educational examples.

For calls, distinguish the Talentree join gate from provider admission. Test copied URLs, server window boundaries, cancellation, rescheduling and calendar privacy. Keep raw room links out of public surfaces.

Return the smallest failing scenario per finding with actor, prior state, action, expected and observed result, evidence and responsible owner. In design reviews label untested scenarios as risks.
