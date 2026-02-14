Firebase deployment guide

1) Prerequisites
- Install Firebase CLI (globally) or use `npx`:

```bash
npm install -g firebase-tools
# or use npx in commands below
```

2) Configure project id
- Open `.firebaserc` and replace `<FIREBASE_PROJECT_ID>` with your Firebase project id, or run:

```bash
npx firebase use --add
```

3) Login and deploy rules + indexes

```bash
npx firebase login
npx firebase deploy --only firestore:rules,firestore:indexes
```

4) Optional: deploy Firebase Hosting (if you want to host on Firebase instead of Netlify)

```bash
npx firebase deploy --only hosting
```

Notes
- The repository already contains `firestore.rules` and `firestore.indexes.json`.
- If Firebase returns an index creation error it will include a direct link to create the required index in the console.
