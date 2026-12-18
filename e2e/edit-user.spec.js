const { test, expect } = require('playwright/test');

test('cancel an edit, correct an invalid name and save by keyboard', async ({ page }) => {
  await page.goto(process.env.APP_URL || 'http://localhost:3000');
  await page.getByRole('button', { name: 'Add a user' }).click();
  const add = page.getByRole('region', { name: 'Add user', exact: true });
  await add.getByLabel('Name', { exact: true }).fill('Anna Example');
  await add.getByLabel('Username').fill('anna_example');
  await add.getByLabel('Email').fill('anna@example.com');
  await add.getByLabel('Phone').fill('00123');
  await add.getByRole('button', { name: 'Add user' }).click();

  const table = page.getByRole('table', { name: 'Users', exact: true });
  const edit = table.getByRole('button', { name: 'Edit Anna Example' });
  const form = page.getByRole('region', { name: 'Edit Anna Example' });
  const name = form.getByLabel('Name', { exact: true });
  const press = key => page.keyboard.press(key);

  async function openEditor() {
    await table.getByRole('checkbox', { name: /Select Anna Example/ }).focus();
    await press('Tab');
    await expect(edit).toBeFocused();
    await press('Enter');
    await expect(name).toBeFocused();
    await expect(name).toHaveValue('Anna Example');
    await press('ControlOrMeta+a');
  }

  await openEditor();
  await page.keyboard.type('Discard this');
  for (let step = 0; step < 5; step++) await press('Tab');
  await expect(form.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await press('Enter');
  await expect(table).toBeFocused();
  await expect(edit).toBeVisible();

  await openEditor();
  await press('Backspace');
  for (let step = 0; step < 4; step++) await press('Tab');
  await expect(form.getByRole('button', { name: 'Save changes' })).toBeFocused();
  await press('Enter');
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await page.keyboard.type('Anna Updated');
  await press('Enter');
  await expect(table).toBeFocused();

  const updated = table.getByRole('row').filter({ hasText: 'anna@example.com' });
  await expect(updated.getByRole('cell', { name: 'Anna Updated', exact: true })).toBeVisible();
  await page.reload();
  await expect(table.locator('tbody tr')).toHaveCount(1);
  await expect(updated.getByRole('cell', { name: 'Anna Updated', exact: true })).toBeVisible();
});
