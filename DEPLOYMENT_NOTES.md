# Deployment Notes – Demo Home + Multi-User Portfolios

## Summary of Changes

### A) Demo Home Page (Root "/")
- Root `/` redirects to `/u/Devloper` (the Developer Demo portfolio)
- Only the Devloper admin can edit the demo via their dashboard
- Demo credentials: `tofayela142@gmail.com` / `1411468703` / username: `Devloper`
- Fixed social links (Facebook, LinkedIn, GitHub) on demo page; editable only by Devloper in Profile

### B) Username at Signup
- Username is required during signup
- Usernames are unique (case-insensitive)
- Portfolio URL format: `/u/:username` (e.g. `/u/Torikul`)

### C) User Data Isolation
- Each user’s profile, messages, and comments are isolated
- Messages sent from a portfolio go only to that portfolio owner’s Inbox
- Comments on blog posts go only to that post’s owner’s Comments section

### D) Analytics
- **Total site visits**: Shown on demo home, incremented per session
- **Total portfolios created**: Shown on demo home; increases on first profile save
- **Blog post views**: Shown on each post and in the Blog Manager

---

## Firebase Updates

### 1. Firestore Rules
Deploy updated `firestore.rules`:

```bash
firebase deploy --only firestore:rules
```

### 2. Firestore Index
If you see an index error for `profiles` + `username_lower`:

- Open the link from the Firestore error in the Firebase Console
- Or create an index manually: Collection `profiles`, field `username_lower` (Ascending)

### 3. Storage Rules
Deploy updated `storage.rules`:

```bash
firebase deploy --only storage
```

`storage.rules` now includes `users/{userId}/**` to match the avatar upload path.

### 4. Existing Devloper Profile
- Ensure the Devloper profile has `username_lower` set
- Either save the profile once from the dashboard, or add `username_lower: "devloper"` manually in Firestore

---

## Netlify Environment Variables

No changes. Keep using the same Firebase env vars:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

---

## Profile Schema Changes

- `username_lower`: used for case-insensitive uniqueness
- `facebook_url`: optional social link
- `portfolio_published`: marks when the portfolio was first saved (for portfolio count)
