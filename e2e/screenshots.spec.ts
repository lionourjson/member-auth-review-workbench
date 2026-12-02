import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

test('capture four tabs, review drawer and rejection validation', async ({ page }) => {
  const viewport = { width: 1440, height: 1100 };
  await page.setViewportSize(viewport);
  await page.goto('/member-auth/applications');
  await expect(page.getByRole('heading', { name: '认证审核' })).toBeVisible();

  const out = path.resolve('screenshots');
  fs.mkdirSync(out, { recursive: true });

  for (const [index, label] of ['pending', 'approved', 'rejected', 'withdrawn'].entries()) {
    await page.locator('.t-tabs__nav-item').nth(index).click();
    await expect(page.locator('table')).toBeVisible();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(out, `${label}.png`), fullPage: true });
  }

  await page.locator('.t-tabs__nav-item').nth(0).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /审核/ }).first().click();

  const drawerContent = page.locator('.t-drawer__content-wrapper');
  await expect(drawerContent).toBeVisible();
  await expect(page.getByText('申请信息')).toBeVisible();
  await expect(page.locator('img.document-thumb').first()).toBeVisible();

  // 等待抽屉滑入过渡动画完全结束，确保 600px 抽屉完整贴合右边缘可见
  await expect.poll(async () => {
    const box = await drawerContent.boundingBox();
    if (!box) return false;
    return box.width >= 580 && Math.abs(box.x + box.width - viewport.width) <= 4;
  }, { timeout: 5000 }).toBe(true);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(out, 'review-drawer.png') });

  const textarea = page.getByPlaceholder('驳回时请填写原因（5–200 字）');
  await textarea.scrollIntoViewIfNeeded();
  await textarea.fill('原因四字');
  await expect(page.getByText('驳回原因至少需要 5 个字')).toBeVisible();
  await expect(page.getByText('4/200')).toBeVisible();
  const rejectButton = page.locator('.drawer-actions button', { hasText: '驳回申请' });
  await rejectButton.scrollIntoViewIfNeeded();
  await expect(rejectButton).toBeDisabled();
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(out, 'rejection-validation.png') });
});
