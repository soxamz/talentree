# Dashboard demo API

The dashboard uses a typed server-side projection of synthetic records. Its source is the single-process demo seed in `src/server/demo/seed.ts`. The server derives identity from the HttpOnly session cookie. Demo accounts are selectable on the sign-in screen. Sign-up creates a temporary profile with no password or email.

| Endpoint | Input and behavior |
| --- | --- |
| POST /api/demo/session | Same-origin JSON with kind signin (mira, jo, noor), signup (first name, skills, timezone), or signout. Sets or revokes the opaque eight-hour cookie. |
| POST /api/dashboard | Same-origin, authenticated JSON discriminated by kind. Supports milestone, request, invite, checkin, report, visibility and chat. Scope protections are enforced on the server. Request decisions require the current revision and an unexpired offer. |
| GET /api/dashboard/session | Authenticated session id plus view ics, calendar or join. Requires participation in an accepted swap. Only join in the session window reveals the demo Jitsi URL. |
| GET /api/dashboard/events | Authenticated event stream with per-user invalidation events and no record contents. Clients refresh their server-rendered projection. |

JSON failures have an error field. Common statuses are 400 for validation, 401 for missing identity, 403 for invalid origin, 404 for unavailable records and 409 for conflicting state. Demo certificates use unlisted share links, and public profile progress starts private.

The demo query bounds history, activity, chat and session rows in memory. Production must replace fixture scans with existing indexed, paginated database services when those services are available. Demo reports are recorded in memory. There is no moderator inbox in this slice.
