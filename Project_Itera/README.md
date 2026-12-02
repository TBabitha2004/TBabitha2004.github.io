# Itera
Small steps. Lasting progress.

## Development status
Personal offline-first study and task manager. Source code is under development; native packages have not been approved or built.

## Run the web version
Open https://tbabitha2004.github.io/Project_Itera/frontend/ or serve the frontend directory using a local HTTP server (for example, npx http-server .). Do not open index.html directly as a file.

## Architecture
- frontend/index.html: forms and interface structure.
- frontend/style.css: layout and appearance.
- frontend/app.js: task, revision, category, activity, settings and local storage logic.
- frontend/scheduler.js: fixed and adaptive revision calculations.
- frontend/notes.js: safe formatted note rendering.
- frontend/sw.js: offline web application cache.
- frontend/cloud.js and sync-ui.js: optional authenticated synchronization.
- backend/sync.sql: versioned cloud snapshots with access control.
- desktop/: Electron window, tray and checklist integration.
- android/: Android WebView and home-screen widget integration.

## Personal data
No account is required. Personal data is stored in the current browser or application profile. Clearing site data or uninstalling may erase it. Export JSON backups regularly. Restore replaces current data; export first. Browser, Android and desktop profiles are separate. Automatic cross-device synchronization requires optional authenticated cloud access. The public website itself is not access restricted.

Existing account users can sign in and use Copy account data to personal mode. This replaces the personal snapshot after retaining a local recovery copy. Cloud data is not deleted. Migration has not yet been verified in a browser.

## Tests
From the repository root:
```
node Project_Itera/frontend/scheduler.test.cjs
node Project_Itera/frontend/cloud.test.cjs
node Project_Itera/frontend/structure.test.cjs
```
The Itera checks workflow also performs JavaScript syntax checks. Passing these tests does not establish browser or native functionality.

## Remaining verification
- Personal-mode persistence, backup and restore, migration, offline reload.
- Task and revision workflows, category and note editing, responsive interface.
- Optional cloud sync and conflict recovery.
- Windows tray and transparent checklist; Android widget and background reminders.
- Native runtime testing after user approval. Android direct widget completion and closed-app reminders are unfinished.

Do not run the manual packaging workflow until the owner has reviewed the codebase and explicitly approved packaging.
