# Dashboard demo architecture

This checkout predates the production implementation. The dashboard demo uses a process-local fixture store and opaque demo sessions in place of PostgreSQL, Prisma and Auth.js so it can run without external credentials. The production architecture remains defined in [the delivery review](delivery-review.md). The demo serves synthetic data and resets when the server restarts.
