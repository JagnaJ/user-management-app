const { test, expect } = require('playwright/test');

test('match every name fragment in any order alongside other filters', async ({ page }) => {
  await page.goto(process.env.APP_URL || 'http://localhost:3000');
  await page.getByRole('button', { name: 'Add a user' }).click();
  const add = page.getByRole('region', { name: 'Add user', exact: true });
  for (const [name, login] of [['Anna Kowalska', 'anna'], ['Maria Kowalska', 'maria'], ['Anna Nowak', 'nowak'], ['Łukasz Żółć', 'lukasz'], ['Lukasz Nowicki', 'luke']]) {
    await add.getByLabel('Name', { exact: true }).fill(name);
    await add.getByLabel('Username').fill(login + '_example');
    await add.getByLabel('Email').fill(login + '@example.com');
    await add.getByLabel('Phone').fill('00123');
    await add.getByRole('button', { name: 'Add user' }).click();
  }

  const name = page.getByLabel('Filter by name');
  const email = page.getByLabel('Filter by email');
  const rows = page.getByRole('table', { name: 'Users' }).locator('tbody tr');
  await name.fill('  KOWALSKA   anna  ');
  await expect(rows).toHaveCount(1);
  await expect(rows.getByRole('cell', { name: 'Anna Kowalska', exact: true })).toBeVisible();

  await name.fill('kow an');
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('Anna Kowalska');
  await name.fill('kow');
  await expect(rows).toHaveCount(2);
  await email.fill('maria@');
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('Maria Kowalska');
  await name.fill('now');
  await expect(page.getByText('No users match your filters.')).toBeVisible();
  await name.press('Escape');
  await expect(name).toBeFocused();
  await expect(name).toHaveValue('');
  await expect(email).toHaveValue('maria@');
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('Maria Kowalska');
  await name.press('Escape');
  await expect(email).toHaveValue('maria@');
  await email.press('Escape');
  await expect(email).toBeFocused();
  await expect(rows).toHaveCount(5);
  await name.fill('ZOLC luk');
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('Łukasz Żółć');
  await name.fill('ŁUKASZ');
  await expect(rows).toHaveCount(2);
  await expect(rows.getByRole('cell', { name: 'Lukasz Nowicki', exact: true })).toBeVisible();

  await name.fill('   ');
  await expect(rows).toHaveCount(5);
});
