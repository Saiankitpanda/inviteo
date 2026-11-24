# Software requirements specification
## Actors and permissions
| Action | Owner | Co-host | Guest | Visitor |
|---|---|---|---|---|
| Create event | yes | own events | own events if authenticated | no |
| Edit event / reminders | yes | granted | no | no |
| Transfer/delete event / manage roles | yes | no | no | no |
| Read invitation | yes | yes | authorized | valid link and visibility policy |
| View guest contact details | yes | only if granted | no | no |
| RSVP | yes | yes | own record | after guest session established |
| Post/vote/upload | yes | yes | if feature enabled | no |
## Functional requirements
- FR01: Firebase Auth Google and phone OTP. Link providers only after proof of control; handle duplicate accounts, expired codes, rate limits and logout. Native Apple sign-in requirement to be reviewed before iOS release.
- FR02: Save draft; validate nonempty title (1–120 chars), description (max 2000), end after start; store UTC timestamps plus IANA zone. Support online/physical location and optional address concealment.
- FR03: Upload images with authenticated scoped path, size/type limits, server validation, thumbnails and EXIF stripping; proposed cover limit 10 MB. Reject invalid uploads.
- FR04: Publish idempotently, assign random opaque link token; allow revocation/rotation. Restricted links require identity matching or a scoped invitation token. Do not equate unlisted with private.
- FR05: Guest can open invitation on mobile/desktop without native install. Public projection excludes contacts, hidden venue and private metadata. Establish scoped guest session before RSVP. Restricted mode verifies invitation entitlement. Return explicit expired/revoked/not-found states.
- FR06: Upsert own RSVP (going/maybe/declined); pending is initial state. Optional plus-one count bounded by host settings. Transaction enforces capacity if enabled and prevents duplicate counts; retry safe. Show confirmation and allow updates until cutoff.
- FR07: Host dashboard subscribes to authorized event/guest changes; show counts including pending and separate attendee headcount from response count. Paginate guest list; filter by status and search.
- FR08: Owner invites co-host, accepts membership and revokes access; authorization checked on every privileged operation.
- FR09: Schedule reminder in event time zone; target all eligible or selected nonresponders; cancel pending jobs, retry with deduplication, distinguish queued/sent/failed. Push requires permission/device token; email requires provider and eligible consent. WhatsApp share is manual, not automated messaging.
- FR10: Provide ICS and map directions; enforce location reveal server-side.
- FR11: Polls enforce one vote per member unless configured otherwise; shared links validated; announcements and uploads have report/remove controls; members can leave. Next web increment.
- FR12: Preferences persist theme, language and notification settings. Support system setting, explicit override and readable Hindi. Soft delete/restore with proposed 30-day retention, confirm before permanent deletion.
## Nonfunctional requirements
- Security: deny-by-default Firestore/Storage rules, server-side authorization for Admin SDK, App Check where supported, throttling, input validation, no secrets in client bundle, safe link previews, CSP, redacted logs.
- Privacy: minimal PII, consent-aware analytics and ads, deletion/export flow, no indexing of unlisted invitations; noindex is not access control. Avoid sensitive details in lock-screen notifications.
- Accessibility: WCAG 2.2 AA target, 4.5:1 normal text contrast, keyboard focus, semantic labels, reduced motion and 44px touch targets.
- Performance: proposed p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 on supported web devices; optimize images and limit blur. Validate under real network conditions.
- Reliability: explicit loading/empty/error/offline states; offline drafts may remain local, but publication and RSVP confirmation require server acknowledgment. Backup and restore test before launch.
## Acceptance tests
1. Host creates draft, reloads, publishes once even after network retry.
2. Guest opens link at 360px, responds, revises response; dashboard updates exactly once.
3. Revoked token, unauthorized event ID, hidden address and guest contacts cannot be read via direct API.
4. Co-host loses privileges immediately after revocation; cannot delete owner event.
5. Reminder handles timezone, duplicate execution, cancellation and missing push permission.
6. Keyboard-only navigation and Hindi text at 200% zoom work without clipping.
7. Invalid/oversize media rejected; private album cannot be fetched by outsider.
8. Event cancel/restore handles guest-facing status and pending reminders.
