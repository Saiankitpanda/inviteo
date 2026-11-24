# inviteo — Engineering Learning Walkthrough

## 1. Architectural Highlights

### How Requests Reach the Backend
1. **Public Guest Request**: When an invitee navigates to `/i/[token]`, Next.js invokes `GET /api/invitations/[token]`. The server performs a lookup on the `invitations/{token}` collection and extracts the target event.
2. **Safe Projection**: The server sanitizes the event object, stripping out private host metadata, member UIDs, and hidden venue coordinates (if the host configured `hideUntilRsvp`).
3. **Transactional RSVP**: When the guest submits an RSVP, `POST /api/invitations/[token]/rsvp` runs a Firestore transaction (`runTransaction`). This ensures that even if hundreds of guests respond concurrently, headcounts and capacity limits remain mathematically consistent without race conditions.

### Authentication & Profiles
- In local development, the application connects to the Firebase Auth Emulator on `127.0.0.1:9099`.
- Profiles are materialized in the `users/{userId}` Firestore collection upon first sign-in, maintaining user appearance, language preference (`en` or `hi`), and selected jewel theme.

### Scalability Insights & Potential Failures at Scale
- **Document Contention**: High-frequency updates to a single document's counters can hit Firestore's 1 write/second limit. For large events (>10,000 guests), distributed counter shards (`distributedCounters`) or batched asynchronous reconciliation via Cloud Tasks should be introduced.
- **Media Optimization**: Uploaded images are routed through Storage rules with strict size limits (<10MB for covers, <20MB for space photos). In production, an image optimization Cloud Function should generate WebP thumbnails.
