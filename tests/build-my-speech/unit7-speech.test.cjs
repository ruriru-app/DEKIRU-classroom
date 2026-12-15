const test = require('node:test');
const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');
const {fileURLToPath} = require('node:url');
const {unitPreset} = require('./support.cjs');
const speechLinks = require('../../grade56/make-sentences-links.js');

const {w, catalog} = unitPreset();
const model = w.SpeechModel;
const grade5 = w.SpeechPresets.get('nh5', 7, catalog);
const grade6 = w.SpeechPresets.get('nh6', 7, catalog);

function update(preset, state, action) {
  const result = model.reduce(preset, state, action);
  assert.ok(result.ok, result.error);
  return result.state;
}

test('both Unit 7 presets are registered and use images from the real card catalog', () => {
  for (const preset of [grade5, grade6]) {
    assert.deepEqual(Array.from(model.validatePreset(preset)), []);
    assert.ok(w.SpeechPresets.list().some(item => item.book === preset.book && item.unit === 7));
    assert.equal(speechLinks.entries(true, preset.book, 7)[0].path,
      `build-my-speech.html?book=${preset.book}&unit=7`);
    for (const choice of Object.values(preset.choiceSets).flat()) {
      if (choice.imageUrl) assert.ok(existsSync(fileURLToPath(choice.imageUrl)), choice.imageUrl);
    }
  }
});

test('Grade 5 is a four-sentence speech with two independently chosen action verbs', () => {
  let state = model.initialState(grade5);
  assert.equal(model.summaryText(grade5, state), [
    'I want to go to Hirosaki.',
    'I want to see the cherry blossoms.',
    'And I want to eat ramen.',
    "It's beautiful."
  ].join('\n'));
  for (const id of ['activity', 'another-activity']) {
    const step = grade5.steps.find(step => step.id === id);
    assert.equal(step.variants.map(variant => variant.id).join(' '), 'drink eat buy see');
  }
  state = update(grade5, state, {type:'ui', patch:{stepId:'activity'}});
  state = update(grade5, state, {type:'variant', stepId:'activity', variantId:'drink'});
  state = update(grade5, state, {type:'add-word', slotId:'activity-drink', id:'orange-juice', text:'orange juice'});
  state = update(grade5, state, {type:'ui', patch:{stepId:'another-activity'}});
  state = update(grade5, state, {type:'variant', stepId:'another-activity', variantId:'buy'});
  state = update(grade5, state, {type:'select', slotId:'another-activity-buy', selection:{kind:'choice', id:'doll'}});
  assert.match(model.summaryText(grade5, state), /I want to drink orange juice\.\nAnd I want to buy a doll\./u);
  assert.equal(model.summaryText(grade5, model.reconcile(grade5, state).state), model.summaryText(grade5, state));
});

test('the optional Grade 5 enjoy sentence appears before the impression and can be removed', () => {
  let state = model.initialState(grade5);
  state = update(grade5, state, {type:'optional', stepId:'enjoy', enabled:true});
  assert.match(model.summaryText(grade5, state), /I want to enjoy cherry blossom viewing\.\nIt's beautiful\.$/u);
  state = update(grade5, state, {type:'optional', stepId:'enjoy', enabled:false});
  assert.equal(model.summaryText(grade5, state).split('\n').length, 4);
});

test('Grade 6 can introduce a school memory with two past-tense details or just one', () => {
  let state = model.initialState(grade6);
  assert.equal(model.summaryText(grade6, state), [
    'My best memory is our school trip.',
    'We went to Kyoto.',
    'We saw many temples.',
    'It was fantastic.'
  ].join('\n'));
  state = update(grade6, state, {type:'select', slotId:'memory', selection:{kind:'choice', id:'sports-day'}});
  state = update(grade6, state, {type:'ui', patch:{stepId:'experiences'}});
  state = update(grade6, state, {type:'variant', stepId:'experiences', variantId:'one'});
  state = update(grade6, state, {type:'select', slotId:'experience', selection:{kind:'choice', id:'ran-relay'}});
  assert.equal(model.summaryText(grade6, state), 'My best memory is our sports day.\nWe ran in a relay.\nIt was fantastic.');
});
