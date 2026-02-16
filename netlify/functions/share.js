const admin = require('firebase-admin');

let firebaseApp;

function initFirebase() {
  if (firebaseApp) return firebaseApp;
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serviceAccountJson) throw new Error('FIREBASE_SERVICE_ACCOUNT env var is not set');
  const serviceAccount = JSON.parse(serviceAccountJson);
  firebaseApp = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
  return firebaseApp;
}

exports.handler = async function (event, context) {
  try {
    initFirebase();
    const db = admin.firestore();
    const username = (event.queryStringParameters && event.queryStringParameters.username) || "";
    const slug = (event.queryStringParameters && event.queryStringParameters.slug) || "";

    if (!username || !slug) {
      return {
        statusCode: 400,
        body: 'Missing username or slug',
      };
    }

    // Find profile by username (case-insensitive where possible)
    const profilesRef = db.collection('profiles');
    const usernameLower = username.trim().toLowerCase();
    let profileSnap = await profilesRef.where('username_lower', '==', usernameLower).limit(1).get();
    if (profileSnap.empty) {
      // fallback to exact username
      profileSnap = await profilesRef.where('username', '==', username).limit(1).get();
      if (profileSnap.empty) {
        return {
          statusCode: 404,
          body: 'Profile not found',
        };
      }
    }

    const profileDoc = profileSnap.docs[0];
    const profile = { id: profileDoc.id, ...profileDoc.data() };

    // Find post by slug in subcollection posts
    const postsRef = profilesRef.doc(profile.id).collection('posts');
    const postSnap = await postsRef.where('slug', '==', slug).limit(1).get();
    if (postSnap.empty) {
      return {
        statusCode: 404,
        body: 'Post not found',
      };
    }

    const postDoc = postSnap.docs[0];
    const post = { id: postDoc.id, ...postDoc.data() };

    const title = post.title || `${profile.full_name || profile.username} | Blog`;
    const description = post.excerpt || profile.bio || '';
    const image = post.image_url || profile.avatar_url || (process.env.DEFAULT_OG_IMAGE || '');

    const canonical = `https://${process.env.SITE_HOST || 'wwwdotmyportfolio.netlify.app'}/u/${username}/blog/${slug}`;

    const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />

    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta property="og:url" content="${escapeHtml(canonical)}" />
    <meta property="og:type" content="article" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />

    <link rel="canonical" href="${escapeHtml(canonical)}" />
    <meta name="robots" content="index, follow" />

    <meta http-equiv="refresh" content="0; url=${escapeHtml(canonical)}" />
    <script>window.location.replace("${escapeHtml(canonical)}")</script>
  </head>
  <body>
    <p>Redirecting to <a href="${escapeHtml(canonical)}">${escapeHtml(canonical)}</a></p>
  </body>
</html>`;

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
      body: html,
    };
  } catch (err) {
    console.error('share function error', err);
    return {
      statusCode: 500,
      body: 'Internal Server Error',
    };
  }
};

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
