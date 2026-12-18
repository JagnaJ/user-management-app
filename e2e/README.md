# Keyboard tests in Chromium

Start the app with `npm start` from the repository root after installing its dependencies. Wait for http://localhost:3000 to load.

In a second terminal, run these commands from the repository root.

```bash
cd e2e
npm install --no-package-lock
npx playwright install chromium
npm test
```

Use `npm test -- --headed` to watch the tests or `npm test -- --debug` to step through them. Set `APP_URL` to override the local address.

Each test starts with empty browser storage and covers part of the [keyboard checklist](../docs/KEYBOARD_CHECKLIST.md).

- Add a user. Submit an empty form, check focus on Name, then add a user and verify the record after reloading.
- Edit a user. Cancel a change, reopen the original record, check validation for an empty name, then save a new name and verify a single updated record after reloading.
