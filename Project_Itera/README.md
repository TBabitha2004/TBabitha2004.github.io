# Itera
Small steps. Lasting progress.

## Run locally
From Project_Itera/frontend run `npx http-server .` (requires Node and may download the free package), or use another local HTTP server. Open the URL printed by the server. HTTPS or localhost is required for service workers and secure browser APIs.

## Tests
Run `node scheduler.test.cjs` from frontend. Browser workflows still need manual testing.

## Current scope
Local tasks, recurring tasks, priorities, categories, revision scheduling, plain-text notes, resource URLs, activity heatmap, theme, JSON export, and foreground browser notifications. Offline shell caching is implemented but not device-tested. No quiz.

## Remaining
Supabase authentication and conflict-safe sync; formatted notes; backup import; native Android widget and Windows transparent checklist; reliable background notifications; Drive OAuth if needed; device testing and packaging. Resource links do not upload files or provide offline copies. Never commit secrets or personal data to this public repository.
