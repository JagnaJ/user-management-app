# Keyboard test in Chromium

Start the app with `npm start` from the repository root after installing its dependencies. Wait for http://localhost:3000 to load.

In a second terminal, run these commands from the repository root.

```bash
cd e2e
npm install --no-package-lock
npx playwright install chromium
npm test
```

Use `npm test -- --headed` to watch the test or `npm test -- --debug` to step through it. Set `APP_URL` to override the local address.

The test starts in a fresh browser context with empty storage. It uses Tab and Enter to submit an empty form, checks focus on Name, adds a fictional user and reloads the page to verify persistence. It covers part of the [keyboard checklist](../docs/KEYBOARD_CHECKLIST.md).
