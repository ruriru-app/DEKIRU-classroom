const test = require('node:test');
const assert = require('node:assert/strict');
const { setup } = require('./practice-test-helper.cjs');

test('Unit activities show their own materials, previews, instructions and launch targets', async () => {
  const t = await setup();
  try {
    const page = t.page;
    const url = t.base + t.senior + '/index.html';
    const panel = page.locator('#unit-activities');
    const tiles = panel.locator('.activity-choice');
    const photo = panel.getByRole('img');
    const open = panel.locator('[data-activity-open]');
    const copy = panel.getByRole('button', { name: '児童配布用URLをコピー' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    for (const book of ['nh5', 'nh6']) {
      for (let unit = 1; unit <= 8; unit++) {
        await page.goto(url + '#/unit/' + book + '/' + unit + '/activities');
        await panel.waitFor();
        if (unit !== 5 && unit !== 6) {
          assert.match(await panel.textContent(), /このUnitの活動は準備中です。/);
          continue;
        }
        const count = book === 'nh5' && unit === 6 ? 4 : 1;
        assert.equal(await tiles.count(), count);
        const listBox = await panel.locator('.activity-list').boundingBox();
        const overviewBox = await panel.locator('.activity-detail').boundingBox();
        assert.ok(listBox.x + listBox.width <= overviewBox.x);
        for (let i = 0; i < count; i++) {
          await tiles.nth(i).click();
          assert.equal(await tiles.nth(i).getAttribute('aria-pressed'), 'true');
          assert.equal(await panel.locator('h2').textContent(), await tiles.nth(i).textContent());
          assert.ok((await panel.locator('.activity-summary').textContent()).trim().length > 20);
          assert.match(await open.textContent(), /別ウインドウで開く/);
          assert.equal(await open.getAttribute('target'), '_blank');
          const variants = panel.locator('[data-variant]');
          for (let j = 0; j < Math.max(1, await variants.count()); j++) {
            if (await variants.count()) await variants.nth(j).click();
            await photo.evaluate(img => img.decode());
            const teacher = new URL(await open.getAttribute('href'), url);
            const student = new URL(await copy.getAttribute('data-activity-copy'));
            if (book === 'nh6' && unit === 5) {
              assert.equal(student.search, '?student=1');
              assert.equal(teacher.searchParams.get('unit'), '5');
            } else assert.equal(teacher.href, student.href);
            if (await variants.count()) assert.ok(teacher.pathname.endsWith(['town.html', 'town-level2.html', 'town-level3.html'][j]));
          }
          if (count === 4 && i === 0) {
            await panel.locator('summary').click();
            for (const file of await panel.locator('a[download]').all()) {
              const res = await page.request.get(new URL(await file.getAttribute('href'), url).href);
              assert.equal((await res.body()).subarray(0, 4).toString(), '%PDF');
            }
          }
        }
      }
    }
    await page.goto(url + '#/unit/nh5/6/activities');
    await tiles.nth(2).click();
    await page.getByRole('tab', {name:'Words', exact:true}).click();
    await page.getByRole('tab', {name:'Activities', exact:true}).click();
    assert.equal(await tiles.nth(2).getAttribute('aria-pressed'), 'true');
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {value: {async writeText(url) {window.copiedUnitUrl = url;}}}));
    await copy.click();
    assert.ok((await page.evaluate(() => window.copiedUnitUrl)).endsWith('/ruriru-party-shopping/index.html'));
    await page.evaluate(() => {navigator.clipboard.writeText = () => Promise.reject(Error('disabled'));});
    await copy.click();
    assert.equal(await panel.locator('input[readonly]').inputValue(), await copy.getAttribute('data-activity-copy'));
    const gameWindow = page.waitForEvent('popup');
    await open.click();
    const popup = await gameWindow;
    await popup.waitForURL(/ruriru-party-shopping\/index\.html$/);
    await popup.close();
    await page.setViewportSize({width: 390, height: 844});
    const detailBox = await panel.locator('.activity-detail').boundingBox();
    const lastTile = await tiles.last().boundingBox();
    assert.ok(detailBox.y >= lastTile.y + lastTile.height);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto(url + '#/activities/Grade5');
    const grade = page.getByRole('tabpanel', {name:'Grade5'});
    await grade.getByRole('button', {name:'Level 3'}).click();
    assert.match(await grade.locator('[data-activity-copy]').getAttribute('data-activity-copy'), /town-level3.html$/);
    assert.deepEqual(errors, []);
  } finally { await t.close(); }
});

test('assigned materials preview real questions and keep class distribution separate from teacher links', async () => {
  const t = await setup();
  try {
    const page = t.page;
    const url = t.base + t.senior + '/index.html#/unit/nh5/1/activities';
    await page.goto(url);
    await page.evaluate(() => {
      const unit = {assignedUnits:[{bookId:'nh5',unit:1}]};
      InterviewStore.create(localStorage).savePreset({...INTERVIEW_CATALOG[0], ...unit, title:'Interview test'});
      InterviewBingoStore.create(localStorage).savePreset({...INTERVIEW_BINGO_CATALOG[0], ...unit, title:'Bingo test'});
      TypingStore.create(localStorage).save({version:1,type:'english-typing',id:'typing-test',title:'Typing test',
        instructions:'練習',entries:[{japanese:'晴れ',english:'sunny'}],assignedUnits:['nh5:1']});
      window.dispatchEvent(new StorageEvent('storage', {key:TypingStore.KEY}));
    });
    const panel = page.locator('#unit-activities');
    const tile = name => panel.getByRole('button', {name, exact:true});
    for (const [name, target] of [['Interview test', 'interview.html'], ['Bingo test', 'interview-bingo-prepare.html']]) {
      await tile(name).click();
      assert.ok(await panel.locator('.activity-preset-sample li').count() > 0);
      const copy = tile('児童配布用URLをコピー');
      assert.equal(await copy.getAttribute('data-activity-copy'), null);
      await copy.click();
      const dialog = page.getByRole('dialog');
      assert.ok((await dialog.locator('iframe').getAttribute('src')).includes(target));
      const frame = dialog.frameLocator('iframe');
      await frame.locator(name === 'Interview test' ? '#rosterSelect' : '#bingoDistribution').waitFor();
      await dialog.getByRole('button', {name:'閉じる'}).click();
      page.once('dialog', d => d.accept());
      await tile('教材を削除').click();
      assert.equal(await tile(name).count(), 0);
    }
    await tile('英語タイピング　Typing test').click();
    assert.match(await panel.locator('.activity-preview').textContent(), /sunny/);
    assert.match(await tile('児童配布用URLをコピー').getAttribute('data-activity-copy'), /typing\.html\?.*#d=/);
    assert.match(await panel.getByRole('link', {name:'教材を編集'}).getAttribute('href'), /typing-creator\.html\?edit=typing-test/);
  } finally { await t.close(); }
});
