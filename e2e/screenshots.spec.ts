import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
test('capture four tabs, review drawer and rejection validation', async ({ page }) => {
 await page.goto('/member-auth/applications'); await expect(page.getByRole('heading',{name:'认证审核'})).toBeVisible();
 const out=path.resolve('screenshots'); fs.mkdirSync(out,{recursive:true});
 for (const [index,label] of ['pending','approved','rejected','withdrawn'].entries()) {
  await page.locator('.t-tabs__nav-item').nth(index).click(); await expect(page.locator('table')).toBeVisible();
  await page.screenshot({path:path.join(out,`${label}.png`),fullPage:true});
 }
 await page.locator('.t-tabs__nav-item').nth(0).click(); await page.getByRole('button',{name:/审核/}).first().click();
 await page.setViewportSize({ width: 1800, height: 1100 });
 await expect(page.getByText('申请信息')).toBeVisible(); await page.screenshot({path:path.join(out,'review-drawer.png'),fullPage:true});
 await page.getByPlaceholder('驳回时请填写原因（5–200 字）').fill('原因四字');
 await expect(page.getByRole('button',{name:'驳回申请'})).toBeDisabled();
 await page.screenshot({path:path.join(out,'rejection-validation.png'),fullPage:true});
});
