---
name: talentree-coordinate
description: Plan one Talentree delivery phase across collaborators, split file ownership, sequence shared contracts and integrate handoffs.
---

# Coordinate a phase

Read root AGENTS.md, docs/delivery-review.md and the active request. Inspect git status and actual scripts. Distinguish planning from authorized execution. A proposed assignment does not start an agent.

- Identify the last verified phase from evidence. State the current outcome, exclusions, missing inputs and acceptance checks. Keep later phases as dependencies or notes.
- Prepare a work table with owner, exact write paths, read-only inputs, contract producer, dependent consumer and proof. Assign one writer per shared file, including package metadata, lockfiles, schema, migrations, shared fixtures, route types, docs and CI.
- Agree on identifiers, fields, actor permissions, time units, errors and test examples before consumers start. When a contract changes, notify affected owners with the old and new behavior and rerun their affected checks.
- Parallelize independent work only when authorized. In a shared tree, coordinate installs, database resets and build output. Never stage another person's changes or overwrite an unexpected edit.
- Integrate producer changes before consumers. Review the combined diff and verify on the integrated tree. The designated integrator owns the phase commit when implementation is authorized.

For example, in phase 6 one owner defines request transitions and the transaction, another owns notification delivery against the event contract, and a third owns race tests in an isolated database. Only the data owner edits Prisma.

Return each handoff as **phase and owner · changed paths · contract delta · checks and actual outcomes · unresolved risks · next recipient**. Include the commit identifier only if created.
