# Product requirements — inviteo
## 1. Vision
A consumer event space that combines beautiful invitations, easy RSVPs and collaboration before and after a gathering. India-first, English/Hindi, broad consumer audience. Free to users, supported by ads where appropriate. Web first, then React Native Android/iOS after approval.
## 2. Users and jobs
Hosts create and share an invitation without design expertise; guests understand details and respond without installing an app; co-hosts coordinate a gathering; participants share decisions and memories.
## 3. Scope and priorities
| ID | Feature | Delivery | Acceptance |
|---|---|---|---|
| P01 | Google and phone OTP host login | Core | Verified identity, session and logout |
| P02 | Event builder | Core | Draft, title, time zone, start/end, venue, cover, description, preview and publish |
| P03 | Themes | Core | Four app accent themes, independent event templates, photo/gradient/pattern/solid and emoji decoration |
| P04 | Share and RSVP | Core | Revocable URL, QR, WhatsApp share sheet, no install, going/maybe/declined and optional +1 |
| P05 | Host workspace | Core | Real-time status, counts, search, filters, edit/cancel event |
| P06 | Privacy | Core | Unlisted links or restricted invitations; address reveal policy; guest list visibility |
| P07 | Reminders | Core | Schedule, cancel, target eligible recipients; show delivery status |
| P08 | Co-hosts | Core | Owner grants/revokes limited roles |
| P09 | Calendar and maps | Core | ICS download, calendar link, directions link |
| P10 | Collaboration | Next web increment | Event polls, shared links, playlist URLs, announcements and guest messages with moderation |
| P11 | Memories | Next web increment | Shared photo album with consent, access control and reporting |
| P12 | Management | Next web increment | Duplicate, archive, soft delete/restore, past event filter |
| P13 | Preferences | Core | System/light/dark, four accent themes, Hindi/English |
| P14 | Ads | After usability validation | Non-blocking, labeled, consent-aware placements; no ads on RSVP or private event content initially |

Expense splitting, settlement and payment processing are explicitly excluded. Public event discovery is deferred; do not accidentally expose private gatherings. Twenty templates and 40+ emojis are target content inventory, not a prerequisite to first internal prototype.
## 4. Journey
Host signs in → chooses template → fills details → previews desktop/mobile → publishes → shares URL/QR → guest opens link → responds → host sees update → reminder → event collaboration/memories.
## 5. Success criteria (proposed targets, not observed metrics)
Median first invitation creation under 3 minutes in usability tests; at least 80% of test users complete RSVP unaided; zero unauthorized access in security tests; no critical accessibility defects. Track create_started, publish_succeeded, invite_opened, rsvp_succeeded and repeat_host, without collecting event names or private messages in analytics.
## 6. Approval gate
Review visual prototypes on 360px, 768px and 1440px screens. Confirm branding, navigation, event privacy and guest RSVP friction before native work. Open decisions: verified guest RSVP versus low-friction anonymous session, email provider, ads placement, exact data retention policy, legal name.
