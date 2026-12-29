const test = require('node:test');
const assert = require('node:assert/strict');
const { unitPreset } = require('./support.cjs');

const { w, catalog } = unitPreset();
const model = w.SpeechModel;

function update(preset, state, action) {
  const result = model.reduce(preset, state, action);
  assert.ok(result.ok, result.error);
  return result.state;
}

test('both books have eight playable units and the speech units start with a single-speaker script', () => {
  for (const book of ['nh5', 'nh6']) {
    const units = w.SpeechPresets.list().filter(p => p.book === book).map(p => p.unit);
    assert.deepEqual(Array.from(units), [1, 2, 3, 4, 5, 6, 7, 8]);
    for (const unit of units) {
      const preset = w.SpeechPresets.get(book, String(unit), catalog);
      const state = model.initialState(preset);
      const text = model.summaryText(preset, state);
      assert.ok(text.split('\n').length >= 2);
      if (book === 'nh6' || [4, 7, 8].includes(unit)) assert.doesNotMatch(text, /\?/);
      if (book === 'nh5' && [1, 2, 3, 6].includes(unit)) assert.match(text, /\?/);
      assert.equal(preset.steps.some(step => step.id === 'free'), book === 'nh6');
    }
  }
});

test('extra free sentences can be saved, reordered, unchecked and removed independently in every Grade 6 unit', () => {
  for (let unit = 1; unit <= 8; unit++) {
    const p = w.SpeechPresets.get('nh6', unit, catalog);
    let state = model.initialState(p);
    delete state.extraFreeRows; // Saved before repeatable sentences were introduced.
    state = model.reconcile(p, state).state;
    const act = action => { state = update(p, state, action); };
    const addText = (slotId, text) => act({type:'add-word', slotId, id:'my-line', text});
    act({type:'ui', patch:{stepId:'free'}});
    addText('free-sentence', 'This is my first idea');
    act({type:'add-free-row'});
    assert.equal(state.ui.stepId, 'free-2');
    addText('free-2-sentence', 'I can share more!');
    act({type:'add-free-row'});
    addText('free-3-sentence', 'Thank you');
    act({type:'move-sentence', sentenceId:'free-3.main', targetIndex:0});
    const restored = model.reconcile(p, JSON.parse(JSON.stringify(state)));
    assert.equal(restored.warnings.length, 0);
    assert.equal(model.summaryText(p, restored.state), model.summaryText(p, state));
    state = restored.state;
    assert.ok(model.summaryText(p, state).startsWith('Thank you.\n'));
    act({type:'optional', stepId:'free', enabled:false});
    act({type:'remove-free-row', stepId:'free-2'});
    assert.doesNotMatch(model.summaryText(p, state), /first idea|share more/);
    assert.deepEqual(Array.from(state.extraFreeRows), [3]);
    act({type:'add-free-row'});
    assert.equal(state.ui.stepId, 'free-4');
    assert.ok(model.summaryText(p, state).includes('Thank you.'));
    assert.ok(!model.summary(p, state).some(line => line.id === 'free-4.main'));
  }
});

test('changing a name changes its spelling, and changing a country updates its examples while preserving personal choices', () => {
  const names = w.SpeechPresets.get('nh5', 1, catalog);
  const named = update(names, model.initialState(names), {type:'add-word', slotId:'name', id:'name-yui', text:'Yui'});
  assert.match(model.summaryText(names, named), /Y-U-I\./);
  const travel = w.SpeechPresets.get('nh6', 4, catalog);
  let state = update(travel, model.initialState(travel), {type:'ui', patch:{stepId:'food'}});
  state = update(travel, state, {type:'add-word', slotId:'food', id:'my-food', text:'local fruit'});
  state = update(travel, state, {type:'ui', patch:{stepId:'country'}});
  state = update(travel, state, {type:'select', slotId:'country', selection:{kind:'choice',id:'france'}});
  assert.match(model.summaryText(travel, state), /France\.[\s\S]*local fruit[\s\S]*the Eiffel Tower[\s\S]*Paris/);
});
