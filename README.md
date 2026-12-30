# User Management App

Manage a user list in your browser with React 18, TypeScript and Redux Toolkit. Start with an empty list, add users individually or import a CSV, then filter, sort and export the records you need. No backend or API key is required.

[Setup](#setup) · [Checks](#checks) · [CSV rules](#csv-rules) · [Browser storage](#browser-storage) · [Roadmap](#roadmap)

**Try it with sample data.** Open **Import CSV**, choose **Download sample CSV** and upload the [sample file](public/sample-users.csv). Leave the exported-file checkbox unchecked. Review the three fictional users and click **Import users**. Importing the same file again triggers the duplicate check.

## Working with users

- **Add or edit.** Name, username, email and phone are required. The app trims whitespace, checks email format and compares usernames and emails without regard to case. Phone numbers can use different national formats. Focus moves to the first invalid field.
- **Save or cancel.** Adding a user clears the filters. Editing preserves the user's ID, stored position and current filters, so an updated row may disappear from the results. Cancel discards the edit. Hiding the add or import panel preserves its draft until reload.
- **Filter and sort.** All active filters must match. Press **Escape** in a filter to clear just that field, or use **Clear filters** to reset all four. In the name filter, enter words or fragments in any order. For example, `kow ann` finds `Anna Kowalska`. Polish letters also match their plain equivalents, so `lukasz` finds `Łukasz`. Search by all or part of a phone number with or without spaces, parentheses, plus signs, dots or hyphens. The displayed number keeps its original formatting. Click a column heading to switch between ascending and descending order across all matching rows. Sorting ignores case and handles numbers naturally without changing stored order. Use **Clear sort** to restore that order on page one while keeping filters and selected rows.
- **Navigate.** Choose 10, 25 or 50 rows per page. Use **First**, **Previous**, **Next** and **Last** to move through results. Changing filters, sort order or page size returns you to page one.
- **Select.** The header checkbox toggles the current page and shows a mixed state for a partial selection. When results span multiple pages, **Select all N results** selects every matching user across those pages. Users hidden by filters stay unselected. When some selected rows are on other pages, the counter shows how many are on this page and how many are elsewhere. Checked rows stay selected across pages, sorting and page-size changes. Changing or clearing filters, adding or importing users, starting an edit or reloading clears the selection.
- **Delete.** Confirm deletion of one row, all selected rows across pages or the entire list. **Delete all users** includes hidden records and clears filters. Cancelling keeps the data. Deletion is disabled while editing and cannot be undone.

## CSV rules

### Import

1. Choose a UTF-8 CSV with a header, up to 1 MB and 1,000 users. The app detects commas, semicolons and tabs. Changing the delimiter resets the suggested column mappings.
2. Check **File summary** for the filename, delimiter and parsed record count. The count excludes the header and remains visible when mapping or field validation fails. Blank lines are ignored. Quoted commas, escaped quotes and multiline fields are supported.
3. Map each of `name`, `username`, `email` and `phone` exactly once. Columns can appear in any order. Review automatic matches for common English headers, assign unfamiliar columns manually and skip extras.
4. Preview the first five users. Error numbers count nonblank records starting with the header as record 1. Invalid fields or duplicate usernames or emails within the file or existing list block the entire batch.
5. Check the ready-to-add count before confirming. **Import users** appends the full batch with new local IDs and clears filters. Existing users are never replaced. **Cancel import** discards the preview.

### Export

| Action | Records included | File |
| --- | --- | --- |
| Export all users (CSV) | Entire list in stored order, regardless of filters | `users.csv` |
| Export filtered (N) | All matches across pages in table sort order | `filtered-users.csv` |
| Export selected (N) | Checked rows across pages in stored order | `selected-users.csv` |

With no filters, **Export filtered** includes the full list in table order. Downloads preserve filters, page and selection. Empty exports are disabled. Filtered and selected exports are also disabled while editing.

All three files contain `name,username,email,phone` and omit internal IDs and unsaved drafts. They use UTF-8 with a BOM, comma delimiters, quoted data fields and CRLF record separators. Embedded quotes, commas and line breaks are escaped.

**Spreadsheet formatting.** Every phone number and any formula-like value receives a leading apostrophe. Some readers display it literally. In Excel, choose UTF-8, comma separation and Text columns to preserve phone formatting. CSV exports are intended for spreadsheets and cannot guarantee a lossless backup.

**Reimporting an export.** Check **This file was exported by this app** only for an unmodified export from this app. It removes protective apostrophes from phone numbers and formula-like fields. Leave it unchecked for other files, including the sample and files transformed by a spreadsheet, to preserve literal apostrophes.

## Browser storage

The app automatically saves the user list in `localStorage` on this device and browser. Filters, selection, navigation preferences and form drafts reset on reload. There is no sync or automatic backup. Clearing site data removes the list.

The app validates stored records before loading them. If data is invalid or unsupported, it preserves the original data, pauses saving for the session and displays a warning. If storage is unavailable or full, you can keep working in memory. Failed writes are retried on the next list change. Export your current list before reloading if saving fails.

## Setup

Clone the repository for local development. In Codespaces, start with `npm ci` in the repository directory.

```bash
git clone https://github.com/JagnaJ/user-management-app.git
cd user-management-app
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000) or the forwarded port in Codespaces. The project uses Create React App, React Redux and CSS.

## Checks

```bash
npm test -- --watchAll=false
npm run build
```

Jest and React Testing Library cover creating, displaying, editing and deleting users, form validation, storage recovery and failed writes, filters, sorting, pagination and selection across pages. CSV tests cover mapping, duplicate rejection, previews, escaping and all three export modes.

For browser checks, follow the [selected CSV export checklist](docs/EXPORT_CHECKLIST.md) and the [keyboard accessibility checklist](docs/KEYBOARD_CHECKLIST.md).

## Roadmap

See the [original milestones and CSV rules](docs/ROADMAP.md) and [open issues](https://github.com/JagnaJ/user-management-app/issues) for upcoming work.

## License

[MIT](LICENSE)
