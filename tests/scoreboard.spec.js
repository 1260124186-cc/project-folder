const { test, expect } = require('@playwright/test');

test('页面加载测试', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  
  await expect(page).toHaveTitle(/体育比赛积分表生成器/);
  
  await expect(page.locator('h1')).toBeVisible();
  
  await expect(page.locator('#add-team-btn')).toBeVisible();
  
  await expect(page.locator('#calculate-btn')).toBeVisible();
});

test('添加球队测试', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  
  await page.fill('#team-name', '测试球队1');
  await page.click('#add-team-btn');
  
  await expect(page.locator('.team-section')).toHaveCount(1);
  
  await expect(page.locator('.team-section h3')).toContainText('测试球队1');
});

test('删除球队测试', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  
  await page.fill('#team-name', '测试球队1');
  await page.click('#add-team-btn');
  
  await page.fill('#team-name', '测试球队2');
  await page.click('#add-team-btn');
  
  await expect(page.locator('.team-section')).toHaveCount(2);
  
  await page.click('.delete-btn');
  
  await expect(page.locator('.team-section')).toHaveCount(1);
});

test('生成积分表测试', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  
  await page.fill('#team-name', '球队A');
  await page.click('#add-team-btn');
  
  await page.locator('.wins[data-team="球队A"]').fill('3');
  await page.locator('.draws[data-team="球队A"]').fill('1');
  await page.locator('.losses[data-team="球队A"]').fill('0');
  await page.locator('.goals-for[data-team="球队A"]').fill('10');
  await page.locator('.goals-against[data-team="球队A"]').fill('2');
  
  await page.click('#calculate-btn');
  
  await expect(page.locator('table')).toBeVisible();
  
  await expect(page.locator('td')).toContainText('球队A');
  
  await expect(page.locator('td')).toContainText('10');
  
  await expect(page.locator('canvas')).toBeVisible();
});
