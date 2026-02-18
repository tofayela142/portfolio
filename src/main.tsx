import { createRoot } from "react-dom/client";
import "./index.css";
import { incrementSiteVisit } from "./lib/firestore";

const hasFirebaseEnv =
  !!import.meta.env.VITE_FIREBASE_API_KEY &&
  !!import.meta.env.VITE_FIREBASE_PROJECT_ID &&
  !!import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;

const rootEl = document.getElementById("root")!;

// Global error overlay to avoid silent black screens on navigation/runtime errors
function showErrorOverlay(message: string) {
  try {
    let el = document.getElementById("__error_overlay");
    if (!el) {
      el = document.createElement("div");
      el.id = "__error_overlay";
      Object.assign(el.style, {
        position: "fixed",
        inset: "0",
        background: "rgba(11,17,28,0.9)",
        color: "#e6eef8",
        zIndex: "99999",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        boxSizing: "border-box",
      });
      const inner = document.createElement("div");
      inner.style.maxWidth = "720px";
      inner.style.width = "100%";
      inner.style.textAlign = "center";
      inner.innerHTML = `<div style="font-family:system-ui, sans-serif"><h2 style=\"margin-bottom:8px\">An error occurred</h2><pre id=\"__error_message\" style=\"white-space:pre-wrap;text-align:left;background:#07111a;padding:12px;border-radius:6px;color:#d6e9ff;\">${message}</pre><div style=\"margin-top:12px;display:flex;gap:8px;justify-content:center\"><button id=\"__error_reload\" style=\"padding:8px 12px;border-radius:6px;background:#0ea5a4;color:white;border:none\">Reload</button><button id=\"__error_close\" style=\"padding:8px 12px;border-radius:6px;background:transparent;color:#cbd5e1;border:1px solid #2b3946\">Close</button></div></div>`;
      el.appendChild(inner);
      document.body.appendChild(el);
      (document.getElementById("__error_reload") as HTMLButtonElement)?.addEventListener("click", () => window.location.reload());
      (document.getElementById("__error_close") as HTMLButtonElement)?.addEventListener("click", () => el && el.remove());
    } else {
      const msg = document.getElementById("__error_message");
      if (msg) msg.textContent = message;
      el.style.display = "flex";
    }
  } catch (e) {
    // ignore overlay errors
  }
}

window.addEventListener("error", (ev) => {
  try {
    console.error("Uncaught error:", ev.error || ev.message, ev.error);
    showErrorOverlay(String(ev.error || ev.message || "Unknown error"));
  } catch (e) {}
});
window.addEventListener("unhandledrejection", (ev) => {
  try {
    console.error("Unhandled rejection:", ev.reason);
    showErrorOverlay(String(ev.reason || "Unhandled rejection"));
  } catch (e) {}
});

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
