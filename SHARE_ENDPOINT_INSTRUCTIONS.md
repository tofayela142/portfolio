Share endpoint for social previews

What this does
- Adds a Netlify Function at `netlify/functions/share.js` that returns a small HTML page with meta tags (title, description, og:image) for a given username and immediately redirects to the SPA route `/u/:username`.
- A redirect rule in `netlify.toml` maps `/share/:username` to the function. Social platforms should fetch `/share/:username` when generating link previews.

How it works
- When a request arrives at `/share/:username`, the function looks up the profile in Firestore using the Admin SDK and returns HTML containing the user's title/description/og tags plus a meta-refresh and client redirect to the SPA URL.

Deployment setup (Netlify)
1. Add a Firebase service account JSON to Netlify as a single environment variable `FIREBASE_SERVICE_ACCOUNT_BASE64` (base64-encoded JSON) or `FIREBASE_SERVICE_ACCOUNT` (raw JSON). Example (locally):

   ```bash
   export FIREBASE_SERVICE_ACCOUNT_BASE64=$(cat service-account.json | base64 -w0)
   ```

2. (Optional) Set `SITE_BASE_URL` to your production base (e.g. `https://wwwdotmyportfolio.netlify.app`) so canonical links are absolute.

3. Deploy. Netlify will run the function and `/share/:username` will return per-user meta.

Usage
- Share the URL `https://<your-site>/share/<username>` (for example `https://wwwdotmyportfolio.netlify.app/share/torikul`). Social apps will show the user's preview and then users will be redirected to `/u/torikul`.

Notes
- This requires server-side access to Firestore via a service account. If you prefer a build-time pre-render approach (static HTML per user), we can add a generator script instead.
