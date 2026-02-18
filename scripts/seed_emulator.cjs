const admin = require('firebase-admin');

// Ensure we target the local emulator
process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';

admin.initializeApp({ projectId: 'd6431c5d-47d9-4420-b8a6-5039881c21a6' });
const db = admin.firestore();

async function seed() {
  const profileRef = db.doc('profiles/demoUser');
  await profileRef.set({ displayName: 'Demo User', email: 'demo@example.com' });

  const projRef = profileRef.collection('projects').doc('proj1');
  await projRef.set({
    title: 'Demo Project',
    status: 'published',
    created_at: admin.firestore.Timestamp.fromDate(new Date('2026-02-16T00:00:00Z')),
  });

  const doc = await projRef.get();
  console.log('Seeded document:', doc.id, 'data=', doc.data());
}

seed().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
