const assert = require('node:assert/strict');
const {setup} = require('./alphabet-helper.cjs');

const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const lowercase = 'abcdefghijklmnopqrstuvwxyz';
const order = [...uppercase].flatMap((letter,index)=>[letter,lowercase[index]]);

async function verifyMatching(){
  const t=await setup(),p=t.page;
  const shareButton=p.locator('#alphabetDistribute');
  const start=p.locator('#alphabetStart');
  const activeHint=p.locator('#alphabetSequence [aria-current=step]');
  const card=letter=>p.locator('[data-alphabet-letter="'+letter+'"]');
  const letters=side=>p.locator('[data-alphabet-side="'+side+'"] [data-alphabet-letter]').allTextContents();
  await t.context.addInitScript(()=>{
    window.spokenLetters=[];
    speechSynthesis.speak=utterance=>window.spokenLetters.push(utterance.text);
    speechSynthesis.cancel=()=>{};
  });
  try{
    await p.goto(t.base+t.games+'/index.html#/alphabetTouch');
    const mode=p.locator('[data-alphabet-mode=matching]');
    await mode.click();
    assert.equal(await mode.getAttribute('aria-pressed'),'true');
    await shareButton.click();
    const share=await p.evaluate(()=>currentRouletteShareUrl);
    assert.equal(JSON.parse(Buffer.from(new URL(share).hash.slice(10),'base64url')).m,'matching');
    await p.goto(share);
    assert.equal(await mode.getAttribute('aria-pressed'),'true');
    assert.equal(await shareButton.isVisible(),false);
    await start.click();
    assert.equal((await letters('upper')).sort().join(''),uppercase);
    assert.equal((await letters('lower')).sort().join(''),lowercase);
    assert.deepEqual(await activeHint.allTextContents(),['A']);
    await card('a').click();
    assert.deepEqual(await activeHint.allTextContents(),['A']);
    assert.equal(await p.locator('.alphabet-letter.gone').count(),0);
    await card('A').click();
    assert.deepEqual(await activeHint.allTextContents(),['a']);
    await card('a').click();
    assert.deepEqual(await activeHint.allTextContents(),['B']);
    await p.waitForFunction(()=>window.spokenLetters.at(-1)==='B');

    for(const letter of order.slice(2))await card(letter).evaluate(button=>button.click());
    assert.equal(await p.locator('#alphabetFinish').isVisible(),true);
    assert.equal(await activeHint.count(),0);
    const recorded=await p.evaluate(()=>localStorage.getItem('dekiru-alphabet-best-v1:matching:easy'));
    assert.ok(Number(recorded)>0,'Matching keeps its own BEST time');
    await p.locator('#alphabetRetry').click();
    assert.equal(await p.locator('.alphabet-letter.gone').count(),0);
    assert.deepEqual(await activeHint.allTextContents(),['A']);
  }finally{
    await t.close();
  }
}

verifyMatching().catch(error=>{console.error(error);process.exitCode=1;});
