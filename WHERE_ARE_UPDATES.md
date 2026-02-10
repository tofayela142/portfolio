# Where to Find Home Page, Counters, Pro.png, and Signup Updates

## 1. Home page (route `/`)

- **File:** `src/App.tsx`  
  - Line 52: `<Route path="/" element={<HomePage />} />`  
  - The root URL `/` renders **HomePage** (no redirect).

- **File:** `src/pages/HomePage.tsx`  
  - This is the **only** component that shows:
    - Fixed profile picture **Pro.png** (nav + hero)
    - **Total site visits** and **Total portfolios created** counters at the **bottom** of the page
    - Demo portfolio content (profile, projects, blog, contact form)

**If you don’t see this:**  
Open **exactly** `https://yoursite.com/` (root). If you open `/u/Devloper` you see the portfolio layout, not the home page with counters.

---

## 2. Profile picture (Pro.png) on home page

- **File:** `src/pages/HomePage.tsx`  
  - **Nav avatar:** around line 170 — `<img src="/Pro.png" ... />`  
  - **Hero (large) avatar:** around line 191 — `<img src="/Pro.png" ... />`  
- Image file: `public/Pro.png`  
  - Home page **always** uses `/Pro.png`; no “Change photo” on this page.

---

## 3. User counters (Total site visits / Total portfolios created)

- **File:** `src/pages/HomePage.tsx`  
  - **Bottom section** (around lines 495–520):  
    - “Platform Statistics” heading  
    - **Total site visits: Y**  
    - **Total portfolios created: X**  
  - Data comes from `getGlobalStats()` in `src/lib/firestore.ts` (fields `visits` and `portfoliosCreated` in `stats/global`).

---

## 4. Signup page (username notice)

- **File:** `src/pages/Auth.tsx`  
  - **Sign up form:**  
    - **Warning callout** above the username field:  
      “Username cannot be changed after signup. Choose carefully.”  
      (amber/yellow box)  
    - **Under the username input:**  
      “Letters, numbers, hyphens and underscores only. Must be unique. **Cannot be changed after signup.**”

---

## 5. After changing code: rebuild and hard refresh

1. Rebuild: `npm run build`  
2. Redeploy (e.g. push to Git so Netlify builds again).  
3. In the browser: **hard refresh** (Ctrl+Shift+R) or open the site in an **incognito** window so you don’t see an old cached bundle.

If the root URL still doesn’t show the home page with counters and Pro.png, the deployed site is likely still serving an old build; trigger a new deploy and clear cache.
