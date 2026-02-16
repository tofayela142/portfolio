export default async (request) => {
  try {
    const url = new URL(request.url);
    // Expected path: /u/:username/blog/:slug or /u/:username/projects/:slug
    const parts = url.pathname.split('/').filter(Boolean); // ['u','username','blog','slug']
    if (parts.length < 4) {
      return new Response('Not Found', { status: 404 });
    }
    const username = parts[1];
    const kind = parts[2];
    const slug = parts[3];
    const type = kind === 'projects' ? 'project' : 'blog';

    const origin = url.origin; // same origin
    const fnUrl = `${origin}/.netlify/functions/share?username=${encodeURIComponent(username)}&slug=${encodeURIComponent(slug)}&type=${encodeURIComponent(type)}`;

    const resp = await fetch(fnUrl, { method: 'GET' });
    const body = await resp.text();

    // Copy relevant headers
    const headers = new Headers();
    resp.headers.forEach((v, k) => {
      // Don't forward hop-by-hop headers
      if (k.toLowerCase() === 'transfer-encoding') return;
      headers.set(k, v);
    });

    return new Response(body, { status: resp.status, headers });
  } catch (err) {
    return new Response('Internal Server Error', { status: 500 });
  }
};
