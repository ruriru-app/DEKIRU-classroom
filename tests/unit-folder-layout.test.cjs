const test = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./practice-test-helper.cjs');

test('the grade island keeps its position without adding height to the Unit page', async () => {
  const t = await setup();
  try {
    const url = t.base + t.senior + '/index.html';
    const page = t.page;
    const island = page.locator('.unit-island svg');
    for (const [width, height] of [[1920, 917], [1366, 655], [390, 844]]) {
      await page.setViewportSize({ width, height });
      for (const book of ['nh5', 'nh6']) {
        await page.goto(url + '#/book/' + book);
        await island.waitFor();
        await page.evaluate(() => document.fonts.ready);
        const expected = await island.boundingBox();
        await page.goto(url + '#/unit/' + book + '/7/words');
        await page.getByRole('tabpanel', { name: 'Words' }).waitFor();
        assert.deepEqual(await island.boundingBox(), expected);
        const heights = await page.locator('.unit-backdrop').evaluate(layer => {
          const before = document.documentElement.scrollHeight;
          layer.hidden = true;
          const after = document.documentElement.scrollHeight;
          layer.hidden = false;
          return [before, after];
        });
        assert.equal(heights[0], heights[1]);
      }
    }
  } finally {
    await t.close();
  }
});

test('Make Sentences keeps the open editor when selecting practice materials', async () => {
  const t = await setup();
  try {
    const page = t.page;
    await page.goto(t.base + t.senior + '/index.html#/unit/nh6/7/words');
    assert.equal(await page.locator('.speech-editor-frame').count(), 0);
    await page.getByRole('tab', { name: 'Make Sentences' }).click();
    const folder = page.getByRole('tabpanel', { name: 'Make Sentences' });
    const editor = folder.frameLocator('iframe');
    const step = editor.locator('button[data-speech-step]').nth(1);
    await step.click();
    for (const id of ['practice', 'memorize']) {
      const title = id.toUpperCase() + ' MY SPEECH';
      await folder.getByRole('button', { name: title, exact: true }).click();
      const detail = folder.getByRole('region', { name: title, exact: true });
      assert.ok(await detail.getByRole('img').isVisible());
      assert.equal(await detail.getByRole('link').getAttribute('href'), id + '-my-speech.html');
      const copy = detail.getByRole('button', { name: '児童配布用URLをコピー' });
      assert.equal(await copy.getAttribute('data-activity-copy'),
        'https://ruriru-app.github.io/DEKIRU-classroom/grade56/' + id + '-my-speech.html');
    }
    await folder.getByRole('button', { name: 'BUILD MY SPEECH', exact: true }).click();
    assert.equal(await step.getAttribute('aria-current'), 'step');
  } finally {
    await t.close();
  }
});
