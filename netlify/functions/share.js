const admin = require("firebase-admin");

// Expecting a base64-encoded service account JSON in FIREBASE_SERVICE_ACCOUNT env var
function initFirebaseAdmin() {
  if (admin.apps && admin.apps.length) return admin.apps[0];
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 || process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT_BASE64 environment variable is required");
  let json = raw;
  try {
    // if base64 encoded, decode
    if (/^[A-Za-z0-9+/=\n\r]+$/.test(raw) && raw.length > 200) {
      const decoded = Buffer.from(raw, "base64").toString("utf8");
      json = decoded;
    }
    const creds = JSON.parse(json);
    admin.initializeApp({
      credential: admin.credential.cert(creds),
    });
    return admin.apps[0];
  } catch (err) {
    console.error("Failed to init Firebase Admin:", err);
    throw err;
  }
}

// Helper: fetch profile by username (case-insensitive) from Firestore
async function getProfileByUsername(username) {
  if (!username) return null;
  const db = admin.firestore();
  const lower = username.trim().toLowerCase();
  // Try username_lower first
  const q = db.collection("profiles").where("username_lower", "==", lower).limit(1);
  const snap = await q.get();
  if (!snap.empty) return { id: snap.docs[0].id, ...snap.docs[0].data() };
  // Fallback to exact username
  const q2 = db.collection("profiles").where("username", "==", username.trim()).limit(1);
  const snap2 = await q2.get();
  if (!snap2.empty) return { id: snap2.docs[0].id, ...snap2.docs[0].data() };
  return null;
}

// Build minimal HTML with meta tags and a client redirect to the SPA route
function renderHtml({ title, description, imageUrl, canonicalUrl }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    ${imageUrl ? `<meta property="og:image" content="${escapeHtml(imageUrl)}" />` : ""}
    <meta property="og:type" content="website" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta http-equiv="refresh" content="0; URL=${escapeHtml(canonicalUrl)}" />
  </head>
  <body>
    <p>Redirecting to <a href="${escapeHtml(canonicalUrl)}">${escapeHtml(canonicalUrl)}</a></p>
    <script>window.location.replace('${escapeJs(canonicalUrl)}');</script>
  </body>
</html>`;
}

function escapeHtml(s) {
  if (!s) return "";
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function escapeJs(s) {
  return String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

exports.handler = async function (event) {
  try {
    initFirebaseAdmin();
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: 'Server configuration error' };
  }

  const username = (event.queryStringParameters && event.queryStringParameters.username) || (event.path && (event.path.split('/').pop())) || null;
  if (!username) {
    return { statusCode: 400, body: 'Missing username' };
  }

  try {
    const profile = await getProfileByUsername(username);
    const siteBase = process.env.SITE_BASE_URL || (event.headers && (event.headers['x-forwarded-host'] ? `https://${event.headers['x-forwarded-host']}` : '')) || '';
    const canonical = siteBase ? `${siteBase.replace(/\/$/, '')}/u/${encodeURIComponent(username)}` : `/u/${encodeURIComponent(username)}`;

    if (!profile) {
      const title = `${username} | Portfolio`;
      const description = `${username}'s professional portfolio showcasing projects, experience, and skills.`;
      const html = renderHtml({ title, description, imageUrl: null, canonicalUrl: canonical });
      return { statusCode: 200, headers: { 'Content-Type': 'text/html' }, body: html };
    }

    const name = profile.full_name || profile.username || username;
    const title = `${name} | Portfolio`;
    const description = profile.headline || profile.bio || `${name}'s professional portfolio showcasing projects, experience, and skills.`;
    const imageUrl = profile.avatar_url || '';
    const html = renderHtml({ title, description, imageUrl, canonicalUrl: canonical });
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'text/html' },
      body: html,
    };
  } catch (err) {
    console.error('Function error:', err);
    return { statusCode: 500, body: 'Internal error' };
  }
};
