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
  await current.check();
  await expect(page.getByText('Selected: 10', { exact: true })).toBeVisible();
  await all.click();
  await expect(page.getByText('Selected: 11', { exact: true })).toBeVisible();
  await expect(all).toBeDisabled();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('checkbox', { name: /^Select Team / })).toBeChecked();
  await current.uncheck();
  await expect(page.getByText('Selected: 10', { exact: true })).toBeVisible();
  await all.click();
  await filter.fill('Other');
  await expect(page.getByText('Selected: 0', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Select all .* results$/ })).toHaveCount(0);
});
