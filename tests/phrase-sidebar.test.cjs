const test = require('node:test');
const assert = require('node:assert/strict');
const {setup} = require('./practice-test-helper.cjs');

test('Phrases opens the first lesson and switches its board inside the Unit folder', async () => {
  const t = await setup();
  try {
    const page = t.page;
    await page.goto(t.base + t.senior + '/index.html#/unit/nh6/7/phrases');
    const folder = page.getByRole('tabpanel', {name: 'Phrases'});
    const topics = folder.locator('.phrase-topic');
    const board = folder.locator('.board');
    await board.locator('.talk-card').first().waitFor();
    assert.equal(await topics.count(), 6);
    assert.equal(await topics.first().getAttribute('aria-pressed'), 'true');
    const left = await topics.first().boundingBox();
    const below = await topics.nth(1).boundingBox();
    const right = await board.boundingBox();
    assert.ok(left.x + left.width <= right.x && left.y + left.height <= below.y + 1);

    await topics.nth(2).click();
    const heading = folder.locator('.sub h2');
    assert.match(await heading.innerText(), /食べたもの/);
    await folder.getByRole('button', {name: '音声', exact: true}).click();
    await folder.locator('.rail button').filter({hasText: 'pizza'}).click();
    assert.match(await board.innerText(), /pizza/);
    assert.match(await topics.nth(2).innerText(), /We ate pizza/);
    await folder.getByRole('button', {name: '次の練習'}).click();
    assert.equal(await topics.nth(3).getAttribute('aria-pressed'), 'true');

    await page.setViewportSize({width: 390, height: 844});
    const menu = folder.getByRole('button', {name: '練習を選ぶ'});
    await menu.click();
    await topics.first().click();
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    assert.match(await heading.innerText(), /一番の思い出/);
    await page.getByRole('tab', {name: 'Words', exact: true}).click();
    assert.ok(await page.locator('#unit-words .practice-card').first().isVisible());
  } finally {
    await t.close();
  }
});
