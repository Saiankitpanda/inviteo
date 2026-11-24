# inviteo — System Architecture & Implementation

## 1. System Topology

```
   ┌─────────────────────────────────────────────────────────┐
   │                    Next.js App Router                   │
   │   - Modern responsive UI (Tailwind CSS, Glassmorphic)   │
   │   - ThemeProvider (Amethyst, Emerald, Sapphire, Ruby)   │
   │   - English / Hindi Localization Context                │
   │   - Client-side Firebase SDK (Local Emulators)          │
   └───────────────────────────┬─────────────────────────────┘
                               │
               ┌───────────────┴───────────────┐
               ▼                               ▼
    ┌─────────────────────┐         ┌─────────────────────┐
    │ Next.js API Routes  │         │ Direct Firestore    │
    │ (Server-side Admin) │         │ (Rules protected)   │
    │  - /api/events      │         │  - Real-time events │
    │  - /api/invitations │         │  - User profiles    │
    │  - /api/reminders   │         │  - Event spaces     │
    └──────────┬──────────┘         └──────────┬──────────┘
               │                               │
               └───────────────┬───────────────┘
                               ▼
        ┌─────────────────────────────────────────────┐
        │        Firebase Emulator Suite              │
        │   - Cloud Firestore (Port 8080)             │
        │   - Firebase Auth (Port 9099)               │
        │   - Cloud Storage (Port 9199)               │
        │   - Emulator UI Hub (Port 4000)             │
        └─────────────────────────────────────────────┘
```

## 2. Security Architecture
- **Firestore Security Rules**: Default-deny model enforcing that unauthenticated clients cannot modify events or private contacts.
- **Server-Authoritative Invariants**: Admin SDK performs RSVP updates inside atomic Firestore transactions (`adminDb.runTransaction`) to guarantee headcount capacity invariants and deduplicate repeated submissions.
- **Opaque Invitation Tokens**: Invitation routes expose only public projections (`/api/invitations/[token]`), preventing leakage of internal notes, user IDs, or unrevealed locations.
