import admin from 'firebase-admin';

let firebaseApp;

// Simple in-memory cache for share responses
// Key: `${type}:${username}:${slug}` -> { html, expires }
const _cache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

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

export const handler = async function (event, context) {
  try {
    // If no Firebase service account is provided, allow a mock mode for testing previews.
    // Set env var `SHARE_MOCK=1` to enable. This avoids failing deploys when testing.
    const username = (event.queryStringParameters && event.queryStringParameters.username) || "";
    const slug = (event.queryStringParameters && event.queryStringParameters.slug) || "";
    const type = (event.queryStringParameters && event.queryStringParameters.type) || 'blog';

    if (!process.env.FIREBASE_SERVICE_ACCOUNT && process.env.SHARE_MOCK === '1') {
      // Return a sample HTML with OG tags using provided username/slug
      const sampleTitle = `Sample ${type} — ${username}/${slug}`;
      const sampleDesc = `This is a sample ${type} description for ${username}/${slug}.`;
      const sampleImage = process.env.DEFAULT_OG_IMAGE || '/pro.png';
      const sampleCanonical = `https://${process.env.SITE_HOST || 'wwwdotmyportfolio.netlify.app'}/u/${username}/${type === 'project' ? 'projects' : 'blog'}/${slug}`;
      const html = `<!doctype html>
<html><head>
  <meta charset="utf-8" />
  <title>${escapeHtml(sampleTitle)}</title>
  <meta name="description" content="${escapeHtml(sampleDesc)}" />
  <meta property="og:title" content="${escapeHtml(sampleTitle)}" />
  <meta property="og:description" content="${escapeHtml(sampleDesc)}" />
  <meta property="og:image" content="${escapeHtml(sampleImage)}" />
  <meta property="og:url" content="${escapeHtml(sampleCanonical)}" />
  <meta property="og:type" content="${type === 'project' ? 'website' : 'article'}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="canonical" href="${escapeHtml(sampleCanonical)}" />
  <meta http-equiv="refresh" content="0; url=${escapeHtml(sampleCanonical)}" />
  <script>window.location.replace("${escapeHtml(sampleCanonical)}")</script>
</head><body>
  <p>Redirecting to <a href="${escapeHtml(sampleCanonical)}">${escapeHtml(sampleCanonical)}</a></p>
</body></html>`;
      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=0, s-maxage=300',
        },
        body: html,
      };
    }

    initFirebase();
    const db = admin.firestore();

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

    // Try cache first
    const cacheKey = `${type}:${username}:${slug}`;
    const cached = _cache.get(cacheKey);
    if (cached && cached.expires > Date.now()) {
      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=0, s-maxage=300',
        },
        body: cached.html,
      };
    }

    // Prepare default metadata from profile
    let title = `${profile.full_name || profile.username}`;
    let description = profile.bio || '';
    let image = profile.avatar_url || (process.env.DEFAULT_OG_IMAGE || '/pro.png');
    let canonical = `https://${process.env.SITE_HOST || 'wwwdotmyportfolio.netlify.app'}/u/${username}`;

    if (type === 'project') {
      // Find project by slug
      const projectsRef = profilesRef.doc(profile.id).collection('projects');
      const projSnap = await projectsRef.where('slug', '==', slug).limit(1).get();
      if (projSnap.empty) {
        return { statusCode: 404, body: 'Project not found' };
      }
      const projDoc = projSnap.docs[0];
      const project = { id: projDoc.id, ...projDoc.data() };
      title = project.title || `${title} | Project`;
      description = project.description || project.excerpt || description;
      image = project.image_url || project.featured_image || image;
      canonical = `https://${process.env.SITE_HOST || 'wwwdotmyportfolio.netlify.app'}/u/${username}/projects/${slug}`;
    } else {
      // default: blog post
      const postsRef = profilesRef.doc(profile.id).collection('posts');
      const postSnap = await postsRef.where('slug', '==', slug).limit(1).get();
      if (postSnap.empty) {
        return { statusCode: 404, body: 'Post not found' };
      }
      const postDoc = postSnap.docs[0];
      const post = { id: postDoc.id, ...postDoc.data() };
      // Build title as: "Post Title — AuthorName"
      const authorLabel = profile.full_name || profile.username || username;
      title = post.title ? `${post.title} — ${authorLabel}` : `${title} | Blog`;
      // Prefer excerpt/summary; fall back to a truncated snippet of body/content
      const rawContent = post.excerpt || post.summary || post.content || post.body || '';
      description = rawContent ? truncate(stripHtml(rawContent), 200) : description;
      image = post.image_url || post.featured_image || image;
      canonical = `https://${process.env.SITE_HOST || 'wwwdotmyportfolio.netlify.app'}/u/${username}/blog/${slug}`;
    }

    // Helper: strip simple HTML tags from content
    function stripHtml(html) {
      if (!html) return '';
      return String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    }

    function truncate(str, n) {
      if (!str) return '';
      if (str.length <= n) return str;
      return str.slice(0, n).trim() + '...';
    }

    const ogType = type === 'project' ? 'website' : 'article';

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
    <meta property="og:type" content="${ogType}" />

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

    // store in cache
    try { _cache.set(cacheKey, { html, expires: Date.now() + CACHE_TTL_MS }); } catch {}
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        // Allow CDNs / scrapers to cache previews for a short time
        'Cache-Control': 'public, max-age=0, s-maxage=300',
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
