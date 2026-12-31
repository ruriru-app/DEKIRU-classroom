const test = require('node:test');
const assert = require('node:assert/strict');
const Links = require('../grade56/make-sentences-links.js');

test('each NHE unit opens its own editor followed by the two pupil practice tools', () => {
  for (const book of ['nh5', 'nh6']) {
    for (let unit = 1; unit <= 8; unit++) {
      const entries = Links.entries(true, book, unit);
      assert.deepEqual(entries.map(entry => entry.id), ['build', 'practice', 'memorize']);
      assert.deepEqual(entries.map(entry => entry.path), [
        `build-my-speech.html?book=${book}&unit=${unit}`,
        'practice-my-speech.html',
        'memorize-my-speech.html',
      ]);
      for (const entry of entries) {
        assert.equal(entry.publicUrl, 'https://ruriru-app.github.io/DEKIRU-classroom/grade56/' + entry.path);
      }
    }
  }
});

test('a unit without BUILD does not receive unmatched speech tools', () => {
  assert.deepEqual(Links.entries(false, 'nh6', 5), []);
});
