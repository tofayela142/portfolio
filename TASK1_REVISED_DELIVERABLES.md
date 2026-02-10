# Task 1 (Revised) — Deliverables

## 1) Firestore schema used

### `profiles/{userId}`
- `user_id` (string): same as doc id
- `username` (string | null): unique, set at signup only; immutable after creation
- `username_lower` (string | null): lowercase for case-insensitive lookup
- `full_name`, `headline`, `bio`, `avatar_url`, `location`, `github_url`, `linkedin_url`, `facebook_url`, `email_public` (nullable strings)
- `created_at`, `updated_at` (ISO strings)
- `portfolio_published` (boolean): legacy
- `portfolioCreated` (boolean): set `true` on first save from dashboard; used to increment `stats/global.portfoliosCreated` once per user

### `messages/{messageId}`
- `user_id` (string): **portfolio owner UID** — messages submitted on "/" go to Developer's UID; on `/u/:username` go to that profile's owner UID
- `name`, `email`, `subject`, `message` (strings)
- `read` (boolean, default false)
- `created_at` (ISO string)

### Comments (subcollection)
- `profiles/{userId}/posts/{postId}/comments/{commentId}`
- `author_name`, `comment_text` (strings)
- `approved` (boolean)
- `created_at` (ISO string)
- Owner is implicit: the profile `userId` in the path. Comments on Developer's posts live under Developer's `userId`; dashboard filters by signed-in user's UID.

### `stats/global` (single document)
- `visits` (number): total site visits (incremented when "/" is loaded, throttled once per browser per 12 hours via localStorage)
- `portfoliosCreated` (number): incremented when a user's profile gets `portfolioCreated: true` for the first time (first save from dashboard)

---

## 2) Files changed

| File | Changes |
|------|--------|
| `src/lib/firestore.ts` | `DEMO_USERNAME` = `"Developer"`; added `DEMO_PASSWORD`; `ProfileData` + `portfolioCreated`; stats use `visits` and `portfoliosCreated`; `getGlobalStats()` returns `{ visits, portfoliosCreated }`; `incrementSiteVisit()` writes `visits`; `setProfile()` sets `portfolioCreated` and increments `portfoliosCreated` on first dashboard save |
| `src/App.tsx` | Route `"/"` renders `<HomePage />` (no redirect) |
| `src/pages/HomePage.tsx` | **New.** Demo portfolio at "/": loads Developer profile from Firestore, hero with fixed `/pro.png` only (no Change photo), contact form sends to Developer UID, counters at bottom (Total site visits, Total portfolios created), calls `incrementSiteVisit()` on mount (throttled) |
| `src/pages/portfolio/PortfolioHome.tsx` | Stats use `visits` and `portfoliosCreated` from `getGlobalStats()`; variable names and bottom section updated |
| `src/pages/Blog.tsx` | Use `DEMO_USERNAME` from `@/lib/firestore` (removed local constant) |
| `src/pages/BlogPost.tsx` | Use `DEMO_USERNAME` from `@/lib/firestore` |
| `src/pages/Auth.tsx` | Already: `sendEmailVerification(newUser)` after signup; toast asks user to verify email (no code change) |
| `src/pages/admin/ProfileEditor.tsx` | Already: username field read-only/disabled; save omits username (no code change) |

**Note:** Messages and comments were already isolated: `getMessages(userId)` and `getAllCommentsForUser(userId)` filter by owner. Contact forms set `user_id` to the viewed portfolio owner (Developer for "/", profile.id for `/u/:username`).

---

## 3) How to test (step-by-step)

### A) Home page "/" is Developer demo
1. Ensure a Firestore profile exists with `username` = `"Developer"` (and `username_lower` = `"developer"`) for the developer account (email `tofayela142@gmail.com`).
2. Open `/` — you should see the Developer’s portfolio (profile, projects, blog preview, contact, counters).
3. Hero image must be fixed `/pro.png` (or fallback `/Pro.png`). No "Change photo" or upload on this page.
4. Log in as Developer (tofayela142@gmail.com / 1411468703). Edit profile/blog/projects from the dashboard. Reload `/` — content should update (hero image stays `/pro.png`).

### B) Username immutable + email verification
1. Sign up a new user at `/auth` with a username. After signup, Firebase sends a verification email.
2. In Admin → Profile, the username field must be read-only/disabled; other fields editable. Save profile — username in Firestore must not change.

### C) Messages and comments routing
1. **On "/"** — send a message via the contact form. In Firestore, the new message must have `user_id` = Developer’s UID. Log in as Developer → Inbox: message appears. Log in as another user → Inbox: that message must not appear.
2. **On `/u/SomeUser`** — send a message. It must have `user_id` = SomeUser’s UID and appear only in SomeUser’s Inbox.
3. **Comments:** Post a comment on Developer’s blog (e.g. from "/" or `/u/Developer/blog/...`). It must appear only in Developer’s Comments moderation. Post a comment on another user’s blog — it must appear only in that user’s Comments.

### D) Home page counters
1. Open `/`. At the bottom you should see "Total site visits: Y" and "Total portfolios created: X".
2. Refresh `/` — visits should increment at most once per 12 hours (same browser; check localStorage key `demo_site_visit_timestamp`).
3. Create a new user, then in dashboard save profile once. `stats/global.portfoliosCreated` should increase by 1 and "Total portfolios created" on "/" should update.

---

## 4) Rules / indexes

- **Firestore rules:** Existing rules are sufficient:
  - `messages`: create by anyone; read/update/delete only when `resource.data.user_id == request.auth.uid`.
  - `profiles` and subcollections (including comments): read public; write by profile owner.
  - `stats/global`: read/write as currently configured (e.g. read public; write for visit/count updates as you allow).
- **Indexes:** Single-field query on `messages` by `user_id` is typically auto-created. If you see an index error in the console, add a composite index for `user_id` (and `read` if used together) as suggested by the error link.

No new rules or indexes were added for this task beyond the above.
