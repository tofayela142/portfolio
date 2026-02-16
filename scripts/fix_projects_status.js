#!/usr/bin/env node
/**
 * Migration script: fix missing `status` field on profiles/{uid}/projects/*
 *
 * Usage:
 *   node scripts/fix_projects_status.js --serviceAccount=./service-account.json [--apply] [--publish] [--limit=100]
 *
 * Options:
 *   --serviceAccount  Path to Firebase service account JSON (required)
 *   --apply           Actually write changes (default: dry-run)
 *   --publish         Set missing statuses to "published" instead of "draft"
 *   --limit           Optional limit of profiles to process (for testing)
 */

const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");

function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  args.forEach((a) => {
    if (a.startsWith("--serviceAccount=")) out.serviceAccount = a.split("=")[1];
    if (a === "--apply") out.apply = true;
    if (a === "--publish") out.publish = true;
    if (a.startsWith("--limit=")) out.limit = parseInt(a.split("=")[1], 10) || 0;
  });
  return out;
}

(async () => {
  const opts = parseArgs();
  if (!opts.serviceAccount) {
    console.error("Missing --serviceAccount argument. See usage in file header.");
    process.exit(1);
  }

  const saPath = path.resolve(opts.serviceAccount);
  if (!fs.existsSync(saPath)) {
    console.error("Service account file not found:", saPath);
    process.exit(1);
  }

  const sa = require(saPath);
  admin.initializeApp({ credential: admin.credential.cert(sa) });
  const db = admin.firestore();

  console.log("Starting migration (dry-run by default)");
  console.log(`Service account: ${saPath}`);
  console.log(`Apply changes: ${opts.apply ? "YES" : "NO (dry-run)"}`);
  console.log(`Missing-status default will be set to: ${opts.publish ? "published" : "draft"}`);

  try {
    const profilesSnap = await db.collection("profiles").get();
    console.log(`Found ${profilesSnap.size} profiles`);
    let totalUpdated = 0;
    let totalMissing = 0;
    let profileCount = 0;

    for (const pDoc of profilesSnap.docs) {
      profileCount++;
      if (opts.limit && profileCount > opts.limit) break;
      const userId = pDoc.id;
      const projectsRef = db.collection("profiles").doc(userId).collection("projects");
      const projSnap = await projectsRef.get();
      if (projSnap.empty) continue;

      const updates = [];
      for (const d of projSnap.docs) {
        const data = d.data();
        if (data.status === undefined || data.status === null) {
          totalMissing++;
          const newStatus = opts.publish ? "published" : "draft";
          updates.push({ ref: d.ref, status: newStatus });
        }
      }

      if (updates.length > 0) {
        console.log(`Profile ${userId} has ${updates.length} projects missing status`);
        if (opts.apply) {
          // Commit in a batch (handle >500 if necessary)
          const BATCH_LIMIT = 500;
          for (let i = 0; i < updates.length; i += BATCH_LIMIT) {
            const batch = db.batch();
            const chunk = updates.slice(i, i + BATCH_LIMIT);
            for (const u of chunk) {
              batch.update(u.ref, { status: u.status, updated_at: new Date().toISOString() });
            }
            await batch.commit();
            totalUpdated += chunk.length;
            console.log(`Committed batch of ${chunk.length} updates for profile ${userId}`);
          }
        } else {
          // dry-run: just log what would be done
          updates.forEach((u) => console.log(`DRY RUN: would set ${u.ref.path} -> status=${u.status}`));
        }
      }
    }

    console.log(`Migration complete. Missing-status docs found: ${totalMissing}. Updated: ${totalUpdated}`);
    if (!opts.apply) console.log("Run with --apply to perform the updates.");
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(2);
  }
  process.exit(0);
})();
