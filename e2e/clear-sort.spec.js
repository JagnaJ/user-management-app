const { test, expect } = require('playwright/test');

test('clear sorting without losing filters or selection', async ({ page }) => {
  await page.goto(process.env.APP_URL || 'http://localhost:3000');
  await page.getByRole('button', { name: 'Add a user' }).click();
  const add = page.getByRole('region', { name: 'Add user', exact: true });
  for (const name of ['Mia', 'Zoe', 'Anna']) {
    await add.getByLabel('Name', { exact: true }).fill(name);
    await add.getByLabel('Username').fill(name + '_example');
    await add.getByLabel('Email').fill(name + '@example.com');
    await add.getByLabel('Phone').fill('00123');
    await add.getByRole('button', { name: 'Add user' }).click();
  }

  const clear = page.getByRole('button', { name: 'Clear sort' });
  await expect(clear).toBeDisabled();
  const filter = page.getByLabel('Filter by name');
  await filter.fill('a');
  const selected = page.getByRole('checkbox', { name: /^Select Mia / });
  await selected.check();
  const names = page.getByRole('cell', { name: /^(Mia|Anna|Zoe)$/ });
  await expect(names).toHaveCount(2);
  const original = await names.allTextContents();
  const sort = page.getByRole('button', { name: 'Sort by name' });
  await sort.click();
  await expect(names).toHaveText(['Anna', 'Mia']);
  if (original[0] === 'Anna') {
    await sort.click();
    await expect(names).toHaveText(['Mia', 'Anna']);
  }

  await clear.press('Enter');
  await expect(clear).toBeDisabled();
  await expect(names).toHaveText(original);
  await expect(filter).toHaveValue('a');
  await expect(selected).toBeChecked();
});
