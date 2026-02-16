import fs from 'fs';
import path from 'path';
import admin from 'firebase-admin';

function loadServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT is not set');
  // If it looks like JSON, parse it; else treat as file path
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    return JSON.parse(trimmed);
  }
  const p = path.isAbsolute(trimmed) ? trimmed : path.resolve(trimmed);
  if (fs.existsSync(p)) {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  }
  throw new Error('FIREBASE_SERVICE_ACCOUNT does not contain JSON and file not found: ' + p);
}

(async () => {
  try {
    const sa = loadServiceAccount();
    admin.initializeApp({ credential: admin.credential.cert(sa) });
    const auth = admin.auth();
    const firestore = admin.firestore();

    const unique = Date.now();
    const email = `test+signup${unique}@example.com`;
    const password = `Test1234!`;
    console.log('Creating test user:', email);
    const userRecord = await auth.createUser({ email, password });
    console.log('User created:', userRecord.uid);

    const profile = {
      user_id: userRecord.uid,
      username: `testsignup${unique}`,
      username_lower: `testsignup${unique}`.toLowerCase(),
      full_name: 'Automated Test',
      headline: null,
      bio: null,
      avatar_url: null,
      location: null,
      github_url: null,
      linkedin_url: null,
      email_public: null,
      portfolioCreated: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log('Writing profile for uid:', userRecord.uid);
    await firestore.doc(`profiles/${userRecord.uid}`).set(profile);
    console.log('Profile written. Verifying...');
    const snap = await firestore.doc(`profiles/${userRecord.uid}`).get();
    console.log('Profile data:', snap.exists ? snap.data() : null);

    // cleanup
    console.log('Cleaning up: deleting profile and user...');
    await firestore.doc(`profiles/${userRecord.uid}`).delete();
    await auth.deleteUser(userRecord.uid);
    console.log('Cleanup complete. Test succeeded.');
    process.exit(0);
  } catch (err) {
    console.error('Test failed:', err?.message || err);
    process.exit(2);
  }
})();
