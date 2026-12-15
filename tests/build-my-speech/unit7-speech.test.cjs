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

test('Grade 6 has four required sentences and separate place and activity cards', () => {
  let state = model.initialState(grade6);
  assert.equal(model.summaryText(grade6, state), [
    'My best memory is our school trip.',
    'We went to Kyoto.',
    'We saw many temples.',
    'It was fantastic.'
  ].join('\n'));
  assert.equal(grade6.steps.filter(step => step.required).map(step => step.label).join(' / '),
    'いちばんの思い出 / 行った場所 / したこと / 感想');
  for (const id of ['activity', 'another-activity']) {
    const variants = grade6.steps.find(step => step.id === id).variants;
    assert.equal(variants.map(variant => variant.id).join(' '), 'saw ate had made played enjoyed watched');
    for (const {id:verb} of variants) {
      const cards = model.choicesFor(grade6, state, id + '-' + verb);
      assert.ok(cards.length >= 3 && cards.every(card => card.imageUrl), verb);
    }
  }
  state = update(grade6, state, {type:'select', slotId:'memory', selection:{kind:'choice', id:'nature-camp'}});
  state = update(grade6, state, {type:'ui', patch:{stepId:'place'}});
  state = update(grade6, state, {type:'select', slotId:'destination', selection:{kind:'choice', id:'went-aquarium'}});
  state = update(grade6, state, {type:'ui', patch:{stepId:'activity'}});
  state = update(grade6, state, {type:'variant', stepId:'activity', variantId:'watched'});
  state = update(grade6, state, {type:'select', slotId:'activity-watched', selection:{kind:'choice', id:'watched-fireworks'}});
  assert.equal(model.summaryText(grade6, state), [
    'My best memory is our outdoor activities.', 'We went to an aquarium.', 'We watched fireworks.', 'It was fantastic.'
  ].join('\n'));
});

test('Grade 6 past verbs show the matching present-tense artwork in sepia', () => {
  const verbPairs = {
    went:['go','action5_016'], saw:['see','action5_018'], ate:['eat','action5_021'],
    had:['have','action5_015'], made:['make','action6_003'], played:['play','action5_005'],
    enjoyed:['enjoy','action6_011'], watched:['watch','action6_006']
  };
  const checkPicture = (token, [present, cardId]) => {
    assert.equal(token.cardId,cardId);
    assert.equal(token.imageTone,'sepia');
    const card = catalog.card(cardId);
    assert.equal(card.label,present);
    assert.ok(existsSync(fileURLToPath(card.imageUrl)), card.imageUrl);
  };
  let state = model.initialState(grade6);
  const [{tokens:placeTokens}] = model.stepSentences(grade6,state,'place');
  checkPicture(placeTokens.find(token => token.word === 'went'), verbPairs.went);
  assert.equal(placeTokens.find(token => token.word === 'Kyoto').imageTone,undefined);
  for (const stepId of ['activity', 'another-activity']) {
    for (const [verb, picture] of Object.entries(verbPairs).slice(1)) {
      state = update(grade6,state,{type:'variant',stepId,variantId:verb});
      const [{tokens}] = model.stepSentences(grade6,state,stepId);
      checkPicture(tokens.find(token => token.word === verb),picture);
    }
  }
  const [{tokens:grade5Place}] = model.stepSentences(grade5,model.initialState(grade5),'destination');
  assert.equal(grade5Place.find(token => token.word === 'go').imageTone,undefined);
});

test('Grade 6 can add another activity, another impression, weather and an independent sentence', () => {
  let state = model.initialState(grade6);
  for (const stepId of ['another-activity', 'another-impression', 'weather', 'free']) {
    state = update(grade6, state, {type:'optional', stepId, enabled:true});
  }
  state = update(grade6, state, {type:'variant', stepId:'another-activity', variantId:'played'});
  state = update(grade6, state, {type:'ui', patch:{stepId:'weather'}});
  state = update(grade6, state, {type:'select', slotId:'weather', selection:{kind:'choice', id:'windy'}});
  assert.equal(model.summaryText(grade6, state).split('\n').slice(4).join('\n'),
    'We played soccer.\nIt was fun.\nThe weather was windy.');
  assert.ok(!grade6.steps.some(step => step.id === 'closing'));

  state = update(grade6, state, {type:'ui', patch:{stepId:'free'}});
  state = update(grade6, state, {type:'add-word', slotId:'free-sentence', id:'free-one', text:'We took pictures'});
  assert.match(model.summaryText(grade6, state), /We took pictures\.$/u);
  state = update(grade6, state, {type:'edit-word', slotId:'free-sentence', id:'free-one', text:'Did you take any pictures?'});
  assert.match(model.summaryText(grade6, state), /Did you take any pictures\?$/u);
  assert.equal(model.summaryText(grade6, model.reconcile(grade6, state).state), model.summaryText(grade6, state));
  state = update(grade6, state, {type:'optional', stepId:'free', enabled:false});
  assert.equal(model.summaryText(grade6, state).split('\n').length, 7);
});

test('Grade 6 restores legacy selections and keeps unsupported saved text in the free line', () => {
  const legacy={
    schemaVersion:1,unitId:'nh6:7',
    slotValues:{
      memory:{kind:'choice',id:'nature-camp'},
      experience:{kind:'choice',id:'went-nara',insertText:'went to Nara'},
      experience2:{kind:'choice',id:'ran-relay',insertText:'ran in a relay'},
      impression:{kind:'choice',id:'exciting'},
      favorite:{kind:'choice',id:'hiking',insertText:'hiking'}
    },
    stepVariants:{experiences:'two'},optionalEnabled:{favorite:true,closing:true},
    sentenceOrder:['memory.main','experiences.main','experiences.more','impression.main','favorite.main','closing.main'],
    ui:{stepId:'experiences',slotId:'experience2'}
  };
  const {state,warnings}=model.reconcile(grade6,legacy);
  assert.equal(warnings.length,0);
  assert.equal(model.summaryText(grade6,state), [
    'My best memory is our outdoor activities.', 'We went to Nara.',
    'It was exciting.', 'We enjoyed hiking.', 'We ran in a relay.'
  ].join('\n'));
  assert.equal(state.ui.stepId,'free');
  assert.equal(model.summaryText(grade6, model.reconcile(grade6, state).state),model.summaryText(grade6,state));
});
