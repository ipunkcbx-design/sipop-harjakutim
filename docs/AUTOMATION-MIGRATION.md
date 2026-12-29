# SIPOP Browser Automation Migration

## Scope
Replace repeatable browser checks previously performed with TinyFish by Playwright running in GitHub Actions.

## Safety boundaries
- Initial workflow is read-only: it opens public SIPOP pages and checks HTTP status and basic document rendering.
- No production login, form submission, report creation, edits, deletes, PDF upload, or Supabase mutations.
- Never add production credentials or service-role keys to repository files.
- Authenticated workflows must use dedicated test accounts and GitHub Actions secrets after an explicit staging plan is approved.

## Running locally
```bash
npm install
npx playwright install chromium
npm run test:e2e
```

## Running in GitHub
Run **SIPOP Browser Tests** manually from Actions, on pull requests touching UI/test files, or on its scheduled weekday check.

## Next phases
1. Verify the read-only smoke workflow and tune route coverage.
2. Add authenticated tests against a staging environment with a dedicated test account.
3. Add safe UI workflows (navigation, screenshots, read-only data checks).
4. Add explicitly approved staging write tests with cleanup and rollback.
5. Only then consider production-safe operational automation.

## Required variables
- `SIPOP_BASE_URL`: optional base URL; defaults to the public GitHub Pages site.
