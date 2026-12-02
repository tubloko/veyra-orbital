import { expect, test } from '@playwright/test';

const referenceFormat = /^VO-[A-HJ-NP-Z2-9]{6}$/;

test('a visitor reserves a cabin and receives a reference', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Reserve a week' }).first().click();

  await expect(page.getByRole('heading', { level: 1, name: 'When do you leave?' })).toBeVisible();
  await page
    .getByRole('group', { name: 'Departures' })
    .getByRole('radio', { disabled: false })
    .first()
    .check();
  await page.getByRole('button', { name: 'Choose a cabin' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Which window?' })).toBeVisible();
  await page.getByRole('radio', { name: 'Nadir', disabled: false }).check();
  await page.getByRole('button', { name: 'Add your details' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Who is flying?' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Full name' }).fill('Ada Lovelace');
  await page.getByRole('textbox', { name: 'Email' }).fill('ada@example.com');
  await page.getByRole('checkbox', { name: /I can give the training/ }).check();
  await page.getByRole('button', { name: 'Hold my cabin' }).click();

  await expect(
    page.getByRole('heading', { level: 1, name: 'Sunrise 001 is yours.' }),
  ).toBeVisible();
  await expect(page.getByText(referenceFormat)).toBeVisible();
});
