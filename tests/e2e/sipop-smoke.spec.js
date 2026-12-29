const { test, expect } = require('@playwright/test');
const publicPages = [
  { path: '', label: 'Beranda SIPOP' },
  { path: 'pm-ugc.html', label: 'Relokasi UGC' },
  { path: 'pm-ugc-detail.html', label: 'Detail Relokasi UGC' },
  { path: 'pm-ugc-export.html', label: 'Ekspor Relokasi UGC' },
  { path: 'pm-osp-ritel.html', label: 'PM OSP Ritel' }
];
for (const pageInfo of publicPages) {
  test(`halaman ${pageInfo.label} dapat dibuka tanpa error HTTP`, async ({ page, request, baseURL }) => {
    const response = await request.get(new URL(pageInfo.path, baseURL).toString());
    expect(response.status(), `HTTP status untuk ${pageInfo.path}`).toBe(200);
    await page.goto(pageInfo.path);
    await expect(page.locator('body')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', /.+/);
  });
}
test('halaman utama dapat dirender pada viewport yang dipilih', async ({ page }) => {
  await page.goto('');
  const viewport = page.viewportSize();
  expect(viewport.width).toBeGreaterThan(0);
  expect(viewport.height).toBeGreaterThan(0);
  await expect(page.locator('body')).toBeVisible();
});
