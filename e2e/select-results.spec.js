const { test, expect } = require('playwright/test');

test('select matching users across pages without including hidden rows', async ({ page }) => {
  await page.goto(process.env.APP_URL || 'http://localhost:3000');
  await page.getByRole('button', { name: 'Add a user' }).click();
  const add = page.getByRole('region', { name: 'Add user', exact: true });
  for (let i = 0; i < 12; i++) {
    await add.getByLabel('Name', { exact: true }).fill(i === 0 ? 'Other' : 'Team ' + i);
    await add.getByLabel('Username').fill('member' + i);
    await add.getByLabel('Email').fill('member' + i + '@example.com');
    await add.getByLabel('Phone').fill('00123');
    await add.getByRole('button', { name: 'Add user' }).click();
  }

  const filter = page.getByLabel('Filter by name');
  await filter.fill('Team');
  const current = page.getByRole('checkbox', { name: 'Select all users on this page' });
  const all = page.getByRole('button', { name: 'Select all 11 results' });
  const breakdown = page.getByText(/on this page, \d+ on other pages/);
  async function cancelDeletion() {
    const prompt = page.waitForEvent('dialog');
    const click = page.getByRole('button', { name: 'Delete selected' }).click();
    const dialog = await prompt;
    const message = dialog.message();
    await dialog.dismiss();
    await click;
    return message;
  }

  await current.check();
  expect(await cancelDeletion()).toBe('Delete 10 selected users? This cannot be undone.');
  await expect(current).toBeChecked();
  await expect(breakdown).toHaveCount(0);
  await expect(page.getByText('Selected: 10', { exact: true })).toBeVisible();
  await all.click();
  await expect(page.getByText('Selected: 11', { exact: true })).toBeVisible();
  await expect(all).toBeDisabled();
  await expect(breakdown).toHaveText('(10 on this page, 1 on other pages)');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('checkbox', { name: /^Select Team / })).toBeChecked();
  await expect(breakdown).toHaveText('(1 on this page, 10 on other pages)');
  expect(await cancelDeletion()).toBe(
    'Delete 11 selected users (1 on this page, 10 on other pages)? This cannot be undone.'
  );
  await expect(current).toBeChecked();
  await current.uncheck();
  await expect(breakdown).toHaveText('(0 on this page, 10 on other pages)');
  await expect(page.getByText('Selected: 10', { exact: true })).toBeVisible();
  await all.click();
  await page.getByLabel('Rows per page').selectOption('25');
  await expect(breakdown).toHaveCount(0);
  await expect(page.getByText('Selected: 11', { exact: true })).toBeVisible();
  await filter.fill('Other');
  await expect(page.getByText('Selected: 0', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Select all .* results$/ })).toHaveCount(0);
});
