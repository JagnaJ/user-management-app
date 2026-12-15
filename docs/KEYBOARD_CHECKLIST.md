# Keyboard accessibility checklist

These are expected results for a manual review. An unchecked item means the check is pending. Record results in a copy of this checklist or in the pull request.

Use a disposable browser profile with an empty list. Enable full keyboard navigation if your browser requires it. Have the [sample CSV](../public/sample-users.csv) and a CSV with at least 21 unique fictional users available. Use 10 rows per page for the navigation checks.

## Focus and labels

- [ ] Move forward with Tab and back with Shift+Tab. Focus stays visible, follows a predictable order and can leave every control. Collapsed panels and disabled buttons are skipped.
- [ ] Use Enter or Space on buttons, Space on checkboxes and arrow keys in select menus. Check that focus indicators remain visible at narrow widths.
- [ ] With a screen reader or the browser accessibility tree, verify that inputs have meaningful names, row actions identify the user and panel buttons expose their expanded state.

## Add and edit

- [ ] Open **Add a user** and tab through Name, Username, Email and Phone. Submit an empty form. Focus moves to Name and the associated error explains what to fix.
- [ ] Fill the fields with fictional data, leaving only Email invalid. Submit again. Focus moves to Email. Correct it and submit. One row appears and focus returns to Name.
- [ ] Activate **Edit** on that row. Name receives focus and the form contains the saved values. Change a field and choose **Cancel**. The original row remains unchanged and focus returns to the table.
- [ ] Reopen the editor, clear a required field and choose **Save changes**. Focus moves to that field. Correct it and save. The updated row appears and focus returns to the table.

## CSV mapping

- [ ] Open **Import CSV** and choose the sample with the keyboard. Leave the exported-file option unchecked. Check that the summary shows three records and the delimiter is Comma.
- [ ] Navigate to the mapping menus. Each accessible name identifies the column number and header. Map Username to name so two columns use name. Both menus indicate the conflict, username is listed as missing and **Import users** is disabled.
- [ ] Restore username. The errors clear and the preview shows three users. Choose **Cancel import** and confirm the preview disappears without adding rows.
- [ ] Choose the larger file with unique values, verify its mappings and activate **Import users**. Focus returns to the file input and the table includes the new records.

## Filters, selection and pagination

- [ ] Tab through all four filters and combine two matching values. Only matching rows appear. Enter a value with no matches. All four page buttons are disabled. Activate **Clear filters** to restore the list.
- [ ] Select one row on a page with multiple users. The header checkbox shows a partial selection and exposes a mixed state. Press Space on the header checkbox. Only the current page becomes selected and the count is 10.
- [ ] Use **Next**, **Last**, **Previous** and **First**. Check the displayed range after each move. First and Previous are disabled at the start. Next and Last are disabled at the end. The original ten rows remain selected when you return.
- [ ] Activate a sort heading twice. The direction changes each time. Change **Rows per page** to 25. The table returns to page one and keeps the selected users. Change a filter and verify the selection clears.

## Record a review

Record the build or commit, browser, operating system and any assistive technology used. Mark each scenario as passed, failed or skipped and explain any skipped checks. For each failure, open a separate issue with reproduction steps, expected behavior and actual behavior. Link the issue from the review.
