const { test, expect } = require('playwright/test');
const fs = require('fs');
const path = require('path');

const screenshotsDir = path.join(process.cwd(), 'test-results', 'screenshots');

function ensureScreenshotsDir() {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

async function swipeOnCanvas(page, from, to) {
  await page.evaluate(({ fromX, fromY, toX, toY }) => {
    const canvas = document.querySelector('#gameCanvas');
    if (!canvas) throw new Error('Canvas nao encontrado');

    function fireTouch(type, x, y) {
      const evt = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(evt, 'changedTouches', {
        value: [{ clientX: x, clientY: y }],
      });
      canvas.dispatchEvent(evt);
    }

    fireTouch('touchstart', fromX, fromY);
    fireTouch('touchend', toX, toY);
  }, {
    fromX: from.x,
    fromY: from.y,
    toX: to.x,
    toY: to.y,
  });
}

test('snake visual flow', async ({ page }) => {
  ensureScreenshotsDir();

  await page.route('http://localhost:8080/**', async (route) => {
    const url = new URL(route.request().url());
    const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
    const localPath = path.join(process.cwd(), pathname.slice(1));

    if (!fs.existsSync(localPath)) {
      await route.fulfill({ status: 404, body: 'Not found' });
      return;
    }

    const ext = path.extname(localPath).toLowerCase();
    const contentType = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
    }[ext] || 'application/octet-stream';

    await route.fulfill({
      status: 200,
      contentType,
      body: fs.readFileSync(localPath),
    });
  });

  await page.goto('http://localhost:8080');
  await expect(page.locator('#startScreen')).toBeVisible();

  await page.screenshot({ path: path.join(screenshotsDir, 'home.png') });

  // Use sem paredes so the snake survives the 3-second capture reliably.
  await page.getByRole('button', { name: 'Sem Paredes' }).first().click();
  await page.getByRole('button', { name: 'Jogar' }).first().click();

  await page.screenshot({ path: path.join(screenshotsDir, 'playing.png') });

  // After 3 seconds of gameplay.
  await page.waitForTimeout(3000);

  const box = await page.locator('#gameCanvas').boundingBox();
  if (!box) throw new Error('Nao foi possivel obter o canvas');
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

  await swipeOnCanvas(page, center, { x: center.x, y: center.y - 120 }); // up
  await page.waitForTimeout(250);
  await swipeOnCanvas(page, center, { x: center.x + 120, y: center.y }); // right
  await page.waitForTimeout(250);
  await swipeOnCanvas(page, center, { x: center.x, y: center.y + 120 }); // down
  await page.waitForTimeout(250);

  await page.screenshot({ path: path.join(screenshotsDir, 'after-swipes.png') });

  // Force game over in classic mode by letting snake hit wall.
  await page.reload();
  await expect(page.locator('#startScreen')).toBeVisible();
  await page.getByRole('button', { name: 'Jogar' }).first().click();
  await expect(page.locator('#gameOverScreen')).toBeVisible({ timeout: 7000 });

  await page.screenshot({ path: path.join(screenshotsDir, 'game-over.png') });
});
