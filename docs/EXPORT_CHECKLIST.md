# Selected CSV export: manual check

Use a disposable list of at least 11 users and choose 10 rows per page.

1. With no rows selected, confirm that **Export selected (0)** is disabled.
2. Select one user on page one, then another on page two. The selected count should be 2.
3. Click **Export selected (2)**. Open `selected-users.csv` and confirm it contains the header `name,username,email,phone` and only those two users, in stored list order.
4. Confirm that page two remains open and both users remain selected after downloading.
5. Click **Export all users (CSV)** and confirm `users.csv` contains the entire list, not just the selected users.
6. Click **Clear selection** and confirm selected export is disabled again.

Phone values intentionally include a leading apostrophe for spreadsheet text handling. See the [README](../README.md) for CSV formatting and import rules.

This checklist describes expected behavior; it is not a record of completed testing.
