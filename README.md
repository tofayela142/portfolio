# Portfolio Maker (Sheikh's Dev Hub)

A Vite + React + TypeScript portfolio app with **Firebase** (Auth, Firestore, Storage), designed for multi-user portfolios and deployable on Netlify.

## Features

- **Firebase Auth** — Email/password sign up and sign in, email verification
- **Firestore** — Profiles, projects, blog posts, resume sections, theme settings, contact messages, comments
- **Firebase Storage** — Avatar and file uploads
- **Public portfolio routes** — `/u/:username` for each user's portfolio (Home, About, Projects, Blog, Contact)
- **Admin dashboard** — Profile editor, projects, blog, inbox, comments moderation, theme, resume/CV

## Setup

### 1. Clone and install

```bash
git clone <YOUR_REPO_URL>
cd sheikhs-dev-hub-main
npm install
```

### 2. Firebase project

1. Create a project at [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** → Email/Password.
3. Create a **Firestore** database.
4. Enable **Storage**.
5. In Project settings → General, add a web app and copy the config.

### 3. Environment variables

Create a `.env` in the project root with your Firebase config (Vite requires `VITE_` prefix):

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Firestore indexes (if needed)

Some queries need composite indexes. When you first run the app, Firestore may log a link to create the missing index in the console; follow it to add the index. Typical indexes:

- `profiles`: (optional) `username` (for “get profile by username”)
- `profiles/{userId}/projects`: `status` + `created_at` (desc); `status` + `featured` + `created_at` (desc)
- `profiles/{userId}/posts`: `published` + `created_at` (desc)
- `messages`: `user_id` + `created_at` (desc); `user_id` + `read`

### 5. Deploy Firestore and Storage rules

From the project root (if using Firebase CLI):

```bash
firebase deploy --only firestore:rules
firebase deploy --only storage
```

Or copy `firestore.rules` and `storage.rules` into your Firebase project and deploy from the console.

### 6. Run locally

```bash
npm run dev
```

Open the app, sign up at `/auth`, then set your **username** in Admin → Profile. Your portfolio will be at `/u/your-username`.

## Deploy on Netlify

1. Build: `npm run build`
2. Publish directory: `dist`
3. **Redirects** are handled by `public/_redirects`:

   ```
   /*    /index.html   200
   ```

   This fixes deep links: e.g. `https://yoursite.netlify.app/u/username` and `/u/username/about` work on refresh.

No Lovable or Supabase: the app uses only Firebase and the existing Vite/React stack.

## Scripts

- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm run preview` — Preview production build
- `npm run lint` — Run ESLint
- `npm run test` — Run tests

## Tech stack

- Vite, React 18, TypeScript
- React Router, TanStack Query
- Tailwind CSS, shadcn/ui, Framer Motion
- Firebase (Auth, Firestore, Storage)
