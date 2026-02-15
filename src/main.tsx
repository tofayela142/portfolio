import { createRoot } from "react-dom/client";
import "./index.css";
import { incrementSiteVisit } from "./lib/firestore";

const hasFirebaseEnv =
  !!import.meta.env.VITE_FIREBASE_API_KEY &&
  !!import.meta.env.VITE_FIREBASE_PROJECT_ID &&
  !!import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;

const rootEl = document.getElementById("root")!;

if (!hasFirebaseEnv) {
  rootEl.innerHTML = `
    <div style="font-family: system-ui, sans-serif; padding: 2rem; max-width: 520px; margin: 0 auto; background: #0f0f0f; color: #e0e0e0; min-height: 100vh; box-sizing: border-box;">
      <h1 style="color: #fff; font-size: 1.5rem; margin-bottom: 1rem;">Configuration needed</h1>
      <p style="margin-bottom: 1rem;">Firebase environment variables are not set for this deployment, so the app cannot start.</p>
      <p style="margin-bottom: 0.75rem;">In <strong>Netlify</strong>: go to <strong>Site configuration → Environment variables</strong> and add:</p>
      <ul style="line-height: 2; margin-bottom: 1.5rem;">
        <li><code style="background:#222; padding:2px 6px; border-radius:4px;">VITE_FIREBASE_API_KEY</code></li>
        <li><code style="background:#222; padding:2px 6px; border-radius:4px;">VITE_FIREBASE_AUTH_DOMAIN</code></li>
        <li><code style="background:#222; padding:2px 6px; border-radius:4px;">VITE_FIREBASE_PROJECT_ID</code></li>
        <li><code style="background:#222; padding:2px 6px; border-radius:4px;">VITE_FIREBASE_STORAGE_BUCKET</code></li>
        <li><code style="background:#222; padding:2px 6px; border-radius:4px;">VITE_FIREBASE_MESSAGING_SENDER_ID</code></li>
        <li><code style="background:#222; padding:2px 6px; border-radius:4px;">VITE_FIREBASE_APP_ID</code></li>
      </ul>
      <p style="color: #999; font-size: 0.9rem;">Then trigger a new deploy. The site will work after that.</p>
    </div>
  `;
} else {
  import("./App.tsx").then(({ default: App }) => {
    createRoot(rootEl).render(<App />);
    // Attempt to record a site visit on initial app load. This covers
    // direct landings to the root and deep links so visits are counted
    // even when `PortfolioLayout` isn't mounted yet.
    incrementSiteVisit().catch((e) => console.warn("incrementSiteVisit failed on app start:", e));
  });
}
