const { test, expect } = require('playwright/test');

test('filter formatted and compact phone numbers without changing the displayed values', async ({ page }) => {
  await page.goto(process.env.APP_URL || 'http://localhost:3000');
  await page.getByRole('button', { name: 'Add a user' }).click();
  const add = page.getByRole('region', { name: 'Add user', exact: true });
  for (const [name, phone] of [['Mia', '+48 (000) 123-456'], ['Zoe', '48000987654']]) {
    await add.getByLabel('Name', { exact: true }).fill(name);
    await add.getByLabel('Username').fill(name + '_example');
    await add.getByLabel('Email').fill(name + '@example.com');
    await add.getByLabel('Phone').fill(phone);
    await add.getByRole('button', { name: 'Add user' }).click();
  }

  const filter = page.getByLabel('Filter by phone');
  const mia = page.getByRole('cell', { name: '+48 (000) 123-456', exact: true });
  const zoe = page.getByRole('cell', { name: '48000987654', exact: true });
  await filter.fill('00123456');
  await expect(mia).toBeVisible();
  await expect(zoe).toHaveCount(0);

  await filter.fill('+48 (000) 987.654');
  await expect(zoe).toBeVisible();
  await expect(mia).toHaveCount(0);

  await filter.fill('+');
  await expect(mia).toBeVisible();
  await expect(zoe).toHaveCount(0);

  await filter.clear();
  await expect(mia).toBeVisible();
  await expect(zoe).toBeVisible();
});
