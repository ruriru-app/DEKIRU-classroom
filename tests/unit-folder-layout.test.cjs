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

test('Words cards keep the same portrait proportions for short and long selections', async () => {
  const t = await setup();
  try {
    const page = t.page;
    await page.setViewportSize({width: 1920, height: 920});
    await page.goto(t.base + t.senior + '/index.html#/unit/nh5/5/words');
    const words = page.locator('#unit-words');
    const cards = words.locator('.practice-card');
    const initialCount = await cards.count();
    assert.ok(initialCount > 12);
    async function checkShape() {
      const sizes = await cards.evaluateAll(nodes => nodes.map(node => {
        const {width, height} = node.getBoundingClientRect();
        return {width, height};
      }));
      assert.ok(sizes.length);
      for (const {width, height} of sizes) {
        assert.ok(width > 0 && Math.abs(width * 4 / 3 - height) < 1, JSON.stringify({width, height}));
      }
    }
    await checkShape();
    const otherGroups = words.locator('[data-nhe-group]:checked:not([data-nhe-group="positions:standard"])');
    while (await otherGroups.count()) await otherGroups.first().uncheck();
    assert.deepEqual(await cards.locator('strong').allTextContents(), ['by', 'in', 'on', 'under']);
    const layout = words.getByRole('combobox', {name:'表示枚数'});
    for (const mode of ['list', '5', '3', '1', 'list']) {
      await layout.selectOption(mode);
      await checkShape();
    }
    const last = await cards.last().boundingBox();
    const area = await words.locator('.practice-scroll').boundingBox();
    assert.ok(last.y + last.height < area.y + area.height - 4);
    await page.setViewportSize({width: 390, height: 844});
    await checkShape();
    await page.setViewportSize({width: 1366, height: 655});
    await words.getByRole('button', {name:'全画面表示'}).click();
    await page.waitForFunction(() => document.fullscreenElement || document.querySelector('.fullscreen-content'));
    await checkShape();
  } finally { await t.close(); }
});
