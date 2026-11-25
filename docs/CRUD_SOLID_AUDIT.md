# CRUD + SOLID Audit & Fix Plan

Audit performed against the current tree (post `c6eba56`). Status of each resource and the SOLID principles, plus the fix plan and what was implemented.

## 1. CRUD matrix (API surface)

| Resource | Create | Read | Update | Delete |
|---|---|---|---|---|
| Events | ✅ POST /api/events | ✅ GET list + one | ✅ PATCH /api/events/[id] | ⚠️ archive POST only (soft) |
| Guests | ✅ invite-out POST + RSVP POST | ✅ GET | ✅ PATCH (paid/upi) | ❌ none (was missing) |
| Links | ✅ POST | ✅ GET | — | ✅ DELETE |
| Members (co-hosts) | ✅ POST | ✅ GET | — | ✅ DELETE |
| Polls | ✅ POST | ✅ GET | ✅ vote via POST | ❌ (was missing) |
| Announcements | ✅ POST | ✅ GET | — | ❌ (was missing) |
| Reminders | ✅ POST | ✅ GET | ✅ deliver via POST | ❌ cancel (was missing) |
| Photos | ✅ POST | ✅ GET + file | — | ✅ DELETE |
| Comments | ✅ POST | ✅ GET | — | ❌ (moderation, later) |
| RSVP | ✅ POST | — | ✅ upsert | ✅ DELETE (cancel) |
| Users/profiles | ✅ POST upsert | ✅ GET | ✅ merge | — |

### UI gaps found (API existed but no UI)
- **Edit event** — PATCH route existed, no edit UI. FIXED: Edit panel in workspace.
- **Archive** — route existed, no button, and archived events still appeared under "Upcoming". FIXED: Archive/Unarchive buttons + Archived tab on dashboard.

### Missing operations implemented
- DELETE guest (host removes + stats rebalance)
- DELETE announcement, DELETE poll, cancel reminder (DELETE)

## 2. SOLID findings

| Principle | Finding | Severity | Action |
|---|---|---|---|
| **S**RP | Route handlers mix HTTP concerns, validation and persistence (photos/links/members/guests logic inline). `eventService.ts` is a 296-line god class (events + guests + RSVP + tokens). | Medium | Documented; refactor staged to avoid clobbering the concurrent session. New logic stays co-located but transactional and documented. |
| **O**CP | Adding a resource means new files (good — routes are open for extension). Event "extras" are carried as loose fields rather than an extensible schema. | Low | OK for demo; typed schema planned post domain-refactor. |
| **D**IP | No interface/adapters between pages and the API (fetch calls inlined in pages). Master spec wants typed domain models + adapters, mock/real separate. | Medium | Roadmap: `lib/api/*` client adapters with typed contracts. |
| **L**SP | N/A (no inheritance). | — | — |
| **I**SP | Routes expose coarse POST actions (`action:'deliver_now'`) rather than focused endpoints. | Low | Documented; acceptable for emulator demo. |

## 3. What this pass changed
1. `DELETE /api/events/[id]/guests?guestId=` — host removes a guest (transactional stats rebalance).
2. `DELETE /api/events/[id]/announcements?announcementId=`.
3. `DELETE /api/events/[id]/polls?pollId=`.
4. `DELETE /api/events/[id]/reminders?jobId=` — cancel a queued reminder.
5. Archive route accepts `{action:'archive'|'unarchive'}`; dashboard gains an **Archived** tab; archived events no longer leak into Upcoming.
6. **Edit event** UI in the workspace (title, description, date, venue, address, cost, online link) → PATCH.
7. Remove buttons wired for guests/announcements/polls/reminders.
8. Verified: typecheck at 0 errors, Playwright smoke on every new operation.

## 4. Roadmap (next refactor, when sessions are serialized)
- Split `eventService` into `events`, `guests`, `tokens` services behind interfaces.
- Shared API error envelope helper; move validation next to routes.
- Client-side typed API adapters replacing inline fetch calls.
- Comments moderation (report/remove) per FR11.
