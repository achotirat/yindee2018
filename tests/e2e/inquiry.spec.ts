import { test, expect } from '@playwright/test';

test('visitor browses to a product and submits an inquiry', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Yindee2018' })).toBeVisible();

  await page.getByRole('link', { name: 'ดูสินค้าทั้งหมด' }).click();
  await expect(page).toHaveURL(/\/products$/);

  await page.getByRole('link', { name: /ขวดกลมใส 250 มล\./ }).first().click();
  await expect(page).toHaveURL(/\/products\/round-clear-250$/);
  await expect(page.locator('body')).not.toContainText('บาท'); // no prices, ever

  await page.getByRole('link', { name: 'สอบถามราคา' }).click();
  await expect(page).toHaveURL(/\/contact/);
  await expect(page.getByLabel('สินค้าที่สนใจ')).toHaveValue('ขวดกลมใส 250 มล.');

  await page.getByLabel('ชื่อ *').fill('ทดสอบ ระบบ');
  await page.getByLabel('เบอร์โทร').fill('0812345678');
  await page.getByRole('button', { name: 'ส่งคำถาม' }).click();

  await expect(page.getByText('ส่งคำถามเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด')).toBeVisible();
});
