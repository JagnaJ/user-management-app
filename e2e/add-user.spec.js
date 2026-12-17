const { test, expect } = require('playwright/test');

test('add a user by keyboard and keep the record after reload', async ({ page }) => {
  await page.goto(process.env.APP_URL || 'http://localhost:3000');
  const open = page.getByRole('button', { name: 'Add a user' });
  await expect(open).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(open).toBeFocused();
  await page.keyboard.press('Enter');

  const form = page.getByRole('region', { name: 'Add user', exact: true });
  const name = form.getByLabel('Name', { exact: true });
  await page.keyboard.press('Tab'); // Import CSV
  await page.keyboard.press('Tab'); // Export is disabled on an empty list.
  await expect(name).toBeFocused();
  for (let step = 0; step < 4; step++) await page.keyboard.press('Tab');
  await expect(form.getByRole('button', { name: 'Add user' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(name).toBeFocused();

  for (const [label, value] of [
    ['Name', 'Anna Example'],
    ['Username', 'anna_example'],
    ['Email', 'anna@example.com'],
    ['Phone', '00123'],
  ]) {
    await expect(form.getByLabel(label, { exact: true })).toBeFocused();
    await page.keyboard.type(value);
    await page.keyboard.press('Tab');
  }
  await expect(form.getByRole('button', { name: 'Add user' })).toBeFocused();
  await page.keyboard.press('Enter');
  const email = page.getByRole('cell', { name: 'anna@example.com' });
  await expect(email).toBeVisible();
  await expect(name).toBeFocused();
  await page.reload();
  await expect(email).toBeVisible();
});
