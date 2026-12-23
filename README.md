# Find your AI — GitHub Pages starter

A static, installable progressive web app (PWA) for matching a task to a starting AI tool and improving a prompt. It is designed to work on GitHub Pages without a backend or third-party JavaScript libraries.

## Publish on GitHub Pages

1. Download and extract the project archive.
2. Put **all files and the `icons/` folder in the repository root**. `index.html` should be directly in that root.
3. In GitHub, open **Settings → Pages**. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Wait for the HTTPS Pages URL. Open it on a phone and choose **Install**. On iPhone/iPad, open the URL in Safari, tap **Share → Add to Home Screen**. On Android, use Chrome’s menu and choose **Install app** or **Add to Home screen**.
5. Visit once while online. The app shell is then cached for offline use. The AI provider links themselves still require the internet.

PWA installation and the service worker do not work from a `file://` preview. Use GitHub Pages (HTTPS) or a local web server for install testing.

## Easy content updates

Edit **`config.js`** for the provider descriptions, task-fit rules, privacy summaries, source links, and release notes. Update both `lastUpdated` and `sourcesReviewed` after checking the current official pages. Keep the product surface clear: ChatGPT app ≠ API, Gemini app ≠ AI Studio/API, Claude consumer ≠ commercial/API, and Sakana Chat ≠ Sakana API. Sakana Chat is the free-to-try web workspace described by Sakana; Namazu API is pay-as-you-go. Fugu Max v2.0 is an API model and should not be shown as the exact Sakana Chat model version unless the live product confirms it.

Edit **`styles.css`** for the visual system and responsive layouts. Edit **`app.js`** only for matching logic and interactions. If you change the app shell file list, update `sw.js` and bump `CACHE_NAME` so existing installs refresh cleanly.

## What the matcher does

- The quick path uses the chosen task, budget, preferred interface, file requirement, and data sensitivity.
- The deeper path has its own visible budget, app/API, and privacy choices; it locally identifies likely task/output terms and missing prompt details, then proposes a structured prompt.
- Matching is a transparent, editable rules-based first pass. It is **not** an AI model, benchmark, or guarantee.
- The page does not call an AI API, upload the brief, save prompt text, or include an API key. Normal web-host request logging can still apply. When a user opens a provider, that provider's own terms apply.
- The current catalog is a small, dated shortlist—not a complete list of AI tools. Verify price, region, model name, privacy, and export features before making a recommendation.

## Privacy and safety boundaries

Do not paste real secrets, confidential source files, health/financial records, or client data into a public AI service. The prompt helper works in the browser, but users may still type sensitive content into it; the project intentionally does not persist that content. The provider privacy notes are summaries with links, not legal advice or a compliance certification.

A true AI-backed semantic advisor, automatically updated model/news data, or provider-specific live price checks require a secure service. Keep secret keys server-side, request the least data needed, disclose the provider and retention, set spend limits, and provide a way to delete user data.

## Files

- `index.html` — accessible page structure and PWA metadata
- `styles.css` — palette, layout, mobile, reduced-motion, and print rules
- `config.js` — editable provider/news/privacy content and fit weights
- `app.js` — local task matcher, prompt coach, menus, installation helper
- `manifest.webmanifest` — install metadata
- `sw.js` — app-shell cache and offline fallback
- `icons/` — install icons

Last project update: **24 December 2026**.
