import { test, expect } from '@playwright/test';

test('brand owner designs a bottle and sends it with an inquiry', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'ลองออกแบบเลย' }).click();
  await expect(page).toHaveURL(/\/design$/);
  await expect(page.locator('body')).not.toContainText('บาท'); // no prices, ever

  await page.getByRole('button', { name: 'ขวดกลมใส 1,000 มล.' }).click();
  await page.getByRole('button', { name: 'ชาเขียว' }).click();
  await page.getByLabel('ชื่อแบรนด์').fill('สวนชาใจดี');
  await page.getByRole('button', { name: 'คาเฟ่อบอุ่น' }).click();
  await page.getByLabel('สโลแกน (ไม่บังคับ)').fill('ชาแท้จากยอดดอย');

  // preview reflects the choices before we send anything
  await expect(page.locator('svg[role="img"]').first()).toContainText('สวนชาใจดี');

  await page.getByRole('button', { name: 'สอบถามพร้อมแบบดีไซน์นี้' }).click();
  await expect(page).toHaveURL(/\/contact\?design=1/);

  await expect(page.getByText('แนบแบบดีไซน์ขวดของคุณมาด้วย')).toBeVisible();
  await expect(page.getByText('ชาเขียว', { exact: false }).first()).toBeVisible();
  await expect(page.getByLabel('สินค้าที่สนใจ')).toHaveValue('ขวดกลมใส 1,000 มล.');
  await expect(page.getByAltText('แบบดีไซน์ขวดของคุณ')).toBeVisible();

  await page.getByLabel('ชื่อ *').fill('ทดสอบ ดีไซน์');
  await page.getByLabel('เบอร์โทร').fill('0812345678');
  const inquiryRequest = page.waitForRequest((r) => r.url().includes('/api/inquiry') && r.method() === 'POST');
  await page.getByRole('button', { name: 'ส่งคำถาม' }).click();
  const req = await inquiryRequest;
  const body = req.postDataJSON() as { designImage?: string; designSummary?: string };
  expect(body.designImage?.startsWith('data:image/png;base64,')).toBe(true);
  expect(body.designSummary).toContain('ชาเขียว');
  await expect(page.getByText('ส่งคำถามเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด')).toBeVisible();
});

test('product page links into the designer with the bottle preselected', async ({ page }) => {
  await page.goto('/products/round-clear-250');
  await page.getByRole('link', { name: 'ออกแบบขวดนี้พร้อมโลโก้ของคุณ' }).click();
  await expect(page).toHaveURL(/\/design\?bottle=round-clear-250$/);
  await expect(page.getByRole('button', { name: 'ขวดกลมใส 250 มล.' })).toHaveAttribute('aria-pressed', 'true');
});
