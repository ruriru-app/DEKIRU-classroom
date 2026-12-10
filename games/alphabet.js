const ALPHABET_LOWER_LETTERS=ALPHABET_LETTERS.map(letter=>letter.toLowerCase());
const ALPHABET_MATCHING_LETTERS=ALPHABET_LETTERS.flatMap((letter,index)=>[letter,ALPHABET_LOWER_LETTERS[index]]);
const ALPHABET_MODE_LABELS={upper:'大文字',lower:'小文字',matching:'組み合わせ Matching'};

function normalizeAlphabetLevel(level){
  const value=String(level||'easy').toLowerCase();
  return ALPHABET_LEVELS.has(value)?value:'easy';
}
function normalizeAlphabetMode(mode){
  return mode==='lower'||mode==='matching'?mode:'upper';
}
function alphabetLetters(){
  if(alphabetMode==='matching')return ALPHABET_MATCHING_LETTERS;
  return alphabetMode==='lower'?ALPHABET_LOWER_LETTERS:ALPHABET_LETTERS;
}
function alphabetBestKey(){
  return 'dekiru-alphabet-best-v1:'+alphabetMode+':'+alphabetLevel;
}
function readAlphabetBest(){
  try{
    const seconds=JSON.parse(localStorage.getItem(alphabetBestKey()));
    return typeof seconds==='number'&&Number.isFinite(seconds)&&seconds>0?seconds:null;
  }catch(error){return null}
}
function updateAlphabetBestDisplay(){
  const seconds=readAlphabetBest();
  const text=seconds===null?'--:--':seconds.toFixed(2)+' sec';
  for(const id of ['alphabetBest','alphabetSetupBest','alphabetFinishBest']){
    const element=document.getElementById(id);if(element)element.textContent=text;
  }
}
function saveAlphabetBest(){
  if(!Number.isFinite(alphabetElapsed)||alphabetElapsed<=0)return false;
  const previous=readAlphabetBest();
  if(previous!==null&&previous<=alphabetElapsed)return false;
  try{localStorage.setItem(alphabetBestKey(),JSON.stringify(alphabetElapsed));return true}
  catch(error){
    const notice=document.getElementById('alphabetStorageNotice');
    if(notice){notice.textContent='BESTを保存できませんでした。このブラウザの保存設定をご確認ください。';notice.hidden=false}
    return false;
  }
}
function updateAlphabetModeButtons(){
  document.querySelectorAll('[data-alphabet-mode]').forEach(button=>{
    const selected=button.dataset.alphabetMode===alphabetMode;
    button.classList.toggle('selected',selected);
    button.setAttribute('aria-pressed',String(selected));
  });
  const help=document.getElementById('alphabetMatchingHelp');
  if(help)help.hidden=alphabetMode!=='matching';
}
function shuffleAlphabet(items){
  const copy=[...items];
  for(let index=copy.length-1;index>0;index--){
    const target=Math.floor(Math.random()*(index+1));
    [copy[index],copy[target]]=[copy[target],copy[index]];
  }
  return copy;
}
function stopAlphabetTimer(){
  if(alphabetTimerFrame)cancelAnimationFrame(alphabetTimerFrame);
  alphabetTimerFrame=0;
}
let alphabetPromptTimer=0;
function cancelAlphabetSpeech(){
  clearTimeout(alphabetPromptTimer);
  alphabetPromptTimer=0;
  if('speechSynthesis' in window)window.speechSynthesis.cancel();
}
function speakAlphabetPrompt(){
  if(!alphabetSoundEnabled||alphabetLevel!=='easy'||alphabetPhase!=='play'||!('speechSynthesis' in window))return;
  const letter=alphabetLetters()[alphabetExpectedIndex];
  if(!letter)return;
  cancelAlphabetSpeech();
  const utterance=new SpeechSynthesisUtterance(letter.toUpperCase());
  utterance.lang='en-US';utterance.rate=.72;utterance.pitch=1;
  window.speechSynthesis.speak(utterance);
}
function updateAlphabetPrompt(){
  const sequence=document.getElementById('alphabetSequence');
  sequence.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const letter=alphabetLetters()[alphabetExpectedIndex]||'';
  const current=[...sequence.children].find(item=>item.textContent===letter);
  current?.setAttribute('aria-current','step');
  document.getElementById('alphabetNextLetter').textContent=letter;
}
function updateAlphabetTimer(){
  if(alphabetPhase!=='play')return;
  alphabetElapsed=(performance.now()-alphabetStartedAt)/1000;
  const time=document.getElementById('alphabetTime');
  if(time)time.textContent=alphabetElapsed.toFixed(2);
  alphabetTimerFrame=requestAnimationFrame(updateAlphabetTimer);
}
function updateAlphabetSoundButton(){
  const button=document.getElementById('alphabetSound');
  if(!button)return;
  button.setAttribute('aria-pressed',String(alphabetSoundEnabled));
  document.getElementById('alphabetSoundIcon').textContent=alphabetSoundEnabled?'🔊':'🔇';
  document.getElementById('alphabetSoundLabel').textContent=alphabetSoundEnabled?'効果音ON':'効果音OFF';
}
function alphabetTone(kind){
  if(!alphabetSoundEnabled)return;
  try{
    alphabetAudioContext=alphabetAudioContext||new (window.AudioContext||window.webkitAudioContext)();
    if(alphabetAudioContext.state==='suspended')alphabetAudioContext.resume();
    const play=(frequency,start,duration,type='sine')=>{
      const oscillator=alphabetAudioContext.createOscillator();
      const gain=alphabetAudioContext.createGain();
      oscillator.type=type;oscillator.frequency.value=frequency;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.16,start+.015);
      gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
      oscillator.connect(gain);gain.connect(alphabetAudioContext.destination);
      oscillator.start(start);oscillator.stop(start+duration+.02);
    };
    const now=alphabetAudioContext.currentTime;
    if(kind==='wrong'){play(190,now,.13,'square');return}
    if(kind==='finish'){play(523,now,.14);play(659,now+.13,.14);play(784,now+.26,.25);return}
    play(760,now,.11);
  }catch(error){}
}
function setAlphabetPhase(phase){
  alphabetPhase=phase;
  updateAlphabetBestDisplay();
  const setup=document.getElementById('alphabetSetup');
  const play=document.getElementById('alphabetPlay');
  const clock=document.getElementById('alphabetClock');
  if(setup)setup.hidden=phase!=='setup';
  if(play)play.hidden=phase==='setup';
  if(clock)clock.hidden=phase==='setup';
  if(phase==='setup'){
    stopAlphabetTimer();
    stopAlphabetMotion();
    cancelAlphabetSpeech();
    const finish=document.getElementById('alphabetFinish');
    if(finish)finish.hidden=true;
  }
}
function alphabetScatteredPositions(level=alphabetLevel){
  const settings=ALPHABET_SCATTER_CONFIG[level]||ALPHABET_SCATTER_CONFIG.extra;
  const positions=[];
  for(let index=0;index<ALPHABET_LETTERS.length;index++){
    let chosen=null;
    let best={left:50,top:50};
    let bestScore=-Infinity;
    for(let attempt=0;attempt<150;attempt++){
      const candidate={
        left:settings.minX+Math.random()*(settings.maxX-settings.minX),
        top:settings.minY+Math.random()*(settings.maxY-settings.minY),
      };
      const score=positions.length?Math.min(...positions.map(position=>Math.hypot(
        (candidate.left-position.left)/settings.xScale,
        (candidate.top-position.top)/settings.yScale,
      ))):99;
      if(score>bestScore){best=candidate;bestScore=score}
      if(score>=.84){chosen=candidate;break}
    }
    positions.push(chosen||best);
  }
  return positions;
}
function alphabetMatchingPositions(half){
  const columns=Number(getComputedStyle(half).getPropertyValue('--alphabet-match-columns'))||5;
  const rows=Math.ceil(ALPHABET_LETTERS.length/columns);
  const slots=Array.from({length:columns*rows},(_,index)=>index);
  return shuffleAlphabet(slots).slice(0,ALPHABET_LETTERS.length).map(slot=>({
    left:(slot%columns+.42+Math.random()*.16)*100/columns,
    top:(Math.floor(slot/columns)+.44+Math.random()*.12)*100/rows,
  }));
}
function stopAlphabetMotion(){
  if(alphabetMotionFrame)cancelAnimationFrame(alphabetMotionFrame);
  alphabetMotionFrame=0;alphabetMotionLastTime=0;alphabetMovingItems=[];
}
function alphabetMovementBounds(board,area={left:0,top:0,width:1,height:1}){
  return {
    left:board.clientWidth*area.left,
    top:board.clientHeight*area.top,
    width:board.clientWidth*area.width,
    height:board.clientHeight*area.height,
  };
}
function alphabetMotionStep(timestamp){
  if(alphabetLevel!=='legend'||alphabetPhase!=='play'){alphabetMotionFrame=0;return}
  if(!alphabetMotionLastTime)alphabetMotionLastTime=timestamp;
  const delta=Math.min(.04,(timestamp-alphabetMotionLastTime)/1000);
  alphabetMotionLastTime=timestamp;
  const boundsByZone=new Map();
  alphabetMovingItems.forEach(item=>{
    if(item.element.classList.contains('gone'))return;
    if(!boundsByZone.has(item.zone)){
      const bounds=alphabetMovementBounds(item.zone,item.area);
      // Legend cards share a size within each zone, which can change when the screen rotates.
      bounds.cardWidth=item.element.offsetWidth;
      bounds.cardHeight=item.element.offsetHeight;
      boundsByZone.set(item.zone,bounds);
    }
    const bounds=boundsByZone.get(item.zone);
    const minX=bounds.left;
    const maxX=Math.max(minX,bounds.left+bounds.width-bounds.cardWidth);
    const minY=bounds.top;
    const maxY=Math.max(minY,bounds.top+bounds.height-bounds.cardHeight);
    item.x+=item.vx*delta;item.y+=item.vy*delta;
    if(item.x<=minX){item.x=minX;item.vx=Math.abs(item.vx)}
    else if(item.x>=maxX){item.x=maxX;item.vx=-Math.abs(item.vx)}
    if(item.y<=minY){item.y=minY;item.vy=Math.abs(item.vy)}
    else if(item.y>=maxY){item.y=maxY;item.vy=-Math.abs(item.vy)}
    item.element.style.transform='translate3d('+item.x+'px,'+item.y+'px,0)';
  });
  alphabetMotionFrame=requestAnimationFrame(alphabetMotionStep);
}
function startAlphabetMotion(area=ALPHABET_MOTION_CONFIG.legend.area){
  stopAlphabetMotion();
  const board=document.getElementById('alphabetBoard');
  if(!board||alphabetLevel!=='legend'||alphabetPhase!=='play')return;
  const zones=alphabetMode==='matching'?[...board.querySelectorAll('.alphabet-match-half')]:[board];
  alphabetMovingItems=zones.flatMap(zone=>placeAlphabetMovingItems(zone,area));
  alphabetMotionFrame=requestAnimationFrame(alphabetMotionStep);
}
function placeAlphabetMovingItems(zone,area){
  const config=ALPHABET_MOTION_CONFIG.legend;
  const bounds=alphabetMovementBounds(zone,area);
  const minSpacing=zone.dataset.alphabetSide?22:54;
  const placed=[];
  return [...zone.querySelectorAll('[data-alphabet-letter]')].map(element=>{
    const width=element.offsetWidth;
    const height=element.offsetHeight;
    const minX=bounds.left;
    const maxX=Math.max(minX,bounds.left+bounds.width-width);
    const minY=bounds.top;
    const maxY=Math.max(minY,bounds.top+bounds.height-height);
    let chosen=null;
    let best={x:minX,y:minY};
    let bestScore=-Infinity;
    for(let attempt=0;attempt<180;attempt++){
      const candidate={
        x:minX+Math.random()*(maxX-minX||0),
        y:minY+Math.random()*(maxY-minY||0),
      };
      const score=placed.length?Math.min(...placed.map(item=>Math.hypot(
        (candidate.x+width/2-item.x-item.width/2)/Math.max(minSpacing,(width+item.width)/2),
        (candidate.y+height/2-item.y-item.height/2)/Math.max(minSpacing,(height+item.height)/2),
      ))):99;
      if(score>bestScore){best=candidate;bestScore=score}
      if(score>=1.05){chosen=candidate;break}
    }
    const position=chosen||best;
    const angle=Math.random()*Math.PI*2;
    const speed=config.speedMin+Math.random()*(config.speedMax-config.speedMin);
    const item={element,zone,x:position.x,y:position.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,width,height,area};
    placed.push(item);
    element.style.transform='translate3d('+item.x+'px,'+item.y+'px,0)';
    return item;
  });
}
function renderAlphabetBoard(){
  const board=document.getElementById('alphabetBoard');
  const next=document.getElementById('alphabetNext');
  if(!board)return;
  const aligned=alphabetLevel==='easy'||alphabetLevel==='normal';
  const moving=alphabetLevel==='legend';
  const ruled=aligned||alphabetLevel==='hard';
  const matching=alphabetMode==='matching';
  board.className='alphabet-board '+(aligned?'aligned':moving?'legend':'scattered')+(alphabetLevel==='hard'?' hard':'')+(alphabetLevel==='extra'?' extra':'')+(alphabetLevel==='normal'?' no-hint':'')+(ruled?' ruled':'');
  board.classList.toggle('matching',matching);
  next.classList.toggle('is-matching',matching);
  if(alphabetLevel==='easy'){
    const hintLetters=matching?[...ALPHABET_LETTERS,...ALPHABET_LOWER_LETTERS]:alphabetLetters();
    document.getElementById('alphabetSequence').replaceChildren(...hintLetters.map(letter=>{
      const item=document.createElement('li');
      item.textContent=letter;
      return item;
    }));
    updateAlphabetPrompt();
  }
  next.hidden=alphabetLevel!=='easy';
  board.replaceChildren();
  if(matching){
    for(const side of ['upper','lower']){
      const half=document.createElement('div');
      half.className='alphabet-match-half';
      half.dataset.alphabetSide=side;
      half.setAttribute('role','group');
      half.setAttribute('aria-label',ALPHABET_MODE_LABELS[side]);
      board.append(half);
      const letters=alphabetLastOrder.filter(letter=>(letter===letter.toUpperCase()?'upper':'lower')===side);
      renderAlphabetCards(half,letters,aligned,moving,ruled);
    }
  }else{
    renderAlphabetCards(board,alphabetLastOrder,aligned,moving,ruled);
  }
}
function renderAlphabetCards(zone,letters,aligned,moving,ruled){
  const matching=Boolean(zone.dataset.alphabetSide);
  const positions=aligned||moving?[]:matching?alphabetMatchingPositions(zone):alphabetScatteredPositions(alphabetLevel);
  const sizes=moving?ALPHABET_MOTION_CONFIG.legend.sizes:[30,38,46,54];
  letters.forEach((letter,index)=>{
    const button=document.createElement('button');
    button.type='button';button.className='alphabet-letter';button.dataset.alphabetLetter=letter;button.textContent=letter;
    button.setAttribute('aria-label',letter);
    if(ruled){
      const guide=document.createElement('span');guide.className='alphabet-guide';guide.setAttribute('aria-hidden','true');
      const glyph=document.createElement('span');glyph.className='alphabet-glyph';glyph.textContent=letter;
      guide.append(glyph);button.textContent='';button.append(guide);
    }
    if(moving){
      button.style.zIndex=String(ALPHABET_LETTERS.length-ALPHABET_LETTERS.indexOf(letter.toUpperCase()));
    }else if(!aligned){
      button.style.left=positions[index].left+'%';button.style.top=positions[index].top+'%';
    }
    if(!matching&&(moving||alphabetLevel==='extra'))button.style.fontSize=sizes[Math.floor(Math.random()*sizes.length)]+'px';
    zone.append(button);
  });
}
function startAlphabetGame(){
  stopAlphabetTimer();stopAlphabetMotion();cancelAlphabetSpeech();
  const newRecord=document.getElementById('alphabetNewRecord');
  if(newRecord)newRecord.hidden=true;
  const notice=document.getElementById('alphabetStorageNotice');
  if(notice){notice.textContent='';notice.hidden=true}
  const finish=document.getElementById('alphabetFinish');
  if(finish)finish.hidden=true;
  const letters=alphabetLetters();
  alphabetExpectedIndex=0;alphabetElapsed=0;alphabetLastOrder=shuffleAlphabet(letters);
  const time=document.getElementById('alphabetTime');
  if(time)time.textContent='0.00';
  setAlphabetPhase('play');renderAlphabetBoard();
  alphabetStartedAt=performance.now();alphabetTimerFrame=requestAnimationFrame(updateAlphabetTimer);
  if(alphabetLevel==='legend')requestAnimationFrame(()=>startAlphabetMotion());
  if(alphabetLevel==='easy')speakAlphabetPrompt();
}
function showAlphabetWrong(event){
  const board=document.getElementById('alphabetBoard');
  if(!board)return;
  const rect=board.getBoundingClientRect();
  const marker=document.createElement('span');marker.className='alphabet-wrong';marker.textContent='×';
  marker.style.left=Math.max(28,Math.min(rect.width-28,event.clientX-rect.left))+'px';
  marker.style.top=Math.max(28,Math.min(rect.height-28,event.clientY-rect.top))+'px';
  board.append(marker);setTimeout(()=>marker.remove(),520);
}
function finishAlphabetGame(){
  alphabetElapsed=(performance.now()-alphabetStartedAt)/1000;stopAlphabetTimer();stopAlphabetMotion();cancelAlphabetSpeech();alphabetPhase='finished';
  const isNewRecord=saveAlphabetBest();updateAlphabetBestDisplay();
  const level=document.getElementById('alphabetFinishLevel');
  if(level)level.textContent={easy:'Easy',normal:'Normal',hard:'Hard',extra:'Extra Hard',legend:'Legend'}[alphabetLevel];
  const newRecord=document.getElementById('alphabetNewRecord');
  if(newRecord)newRecord.hidden=!isNewRecord;
  const time=document.getElementById('alphabetTime');
  if(time)time.textContent=alphabetElapsed.toFixed(2);
  const result=document.getElementById('alphabetFinishTime');
  if(result)result.textContent=alphabetElapsed.toFixed(2)+' sec';
  const finish=document.getElementById('alphabetFinish');
  if(finish)finish.hidden=false;
  alphabetTone('finish');
}
function chooseAlphabetLetter(letter,button,event){
  if(alphabetPhase!=='play')return;
  const letters=alphabetLetters();
  const expected=letters[alphabetExpectedIndex];
  if(letter!==expected){alphabetTone('wrong');showAlphabetWrong(event);return}
  if(alphabetLevel==='easy')cancelAlphabetSpeech();
  alphabetTone('correct');button.classList.add('gone');alphabetExpectedIndex++;
  if(alphabetLevel==='easy')updateAlphabetPrompt();
  if(alphabetExpectedIndex>=letters.length){finishAlphabetGame();return}
  if(alphabetLevel==='easy'&&alphabetSoundEnabled)alphabetPromptTimer=setTimeout(speakAlphabetPrompt,140);
}
function openAlphabetTouch(options={}){
  closeRouletteShare();
  alphabetLevel=normalizeAlphabetLevel(options.level||alphabetLevel);
  alphabetMode=normalizeAlphabetMode(options.mode||alphabetMode);
  alphabetSharedMode=Boolean(options.shared);
  alphabetReturnPage=options.returnPage||'lt1unit';
  document.getElementById('alphabetShareError').hidden=true;
  document.getElementById('alphabetOptions').hidden=false;
  updateAlphabetModeButtons();
  document.querySelectorAll('[data-alphabet-level]').forEach(button=>button.classList.toggle('selected',button.dataset.alphabetLevel===alphabetLevel));
  updateAlphabetSoundButton();setAlphabetPhase('setup');show('alphabetTouch');
}
function backFromAlphabet(){
  if(alphabetPhase!=='setup'){setAlphabetPhase('setup');return}
  if(alphabetSharedMode)return;
  show(alphabetReturnPage||'lt1unit');
}
function encodeAlphabetShare(){
  const payload={v:1,g:'at',m:alphabetMode,l:alphabetLevel};
  return bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
}
function decodeAlphabetShare(value){
  const payload=JSON.parse(new TextDecoder().decode(base64UrlToBytes(value)));
  if(payload?.v!==1||payload?.g!=='at')throw new Error('未対応の配布URLです');
  return {level:normalizeAlphabetLevel(payload.l),mode:normalizeAlphabetMode(payload.m)};
}
function buildAlphabetShareUrl(){
  const base=location.origin&&location.origin!=='null'?location.origin+location.pathname:location.href.split('#')[0];
  return base+'#alphabet='+encodeAlphabetShare();
}
function openAlphabetShare(){
  const modal=document.getElementById('rouletteShareModal');
  const qrRoot=document.getElementById('rouletteShareQr');
  if(!modal||!qrRoot)return;
  currentRouletteShareUrl=buildAlphabetShareUrl();
  document.getElementById('rouletteShareGameName').textContent='ALPHABET TOUCH（'+ALPHABET_MODE_LABELS[alphabetMode]+'）';
  document.getElementById('rouletteShareStatus').textContent='';
  try{
    if(typeof qrcode!=='function')throw new Error('QRコード機能を読み込めませんでした');
    const qr=qrcode(0,'L');qr.addData(currentRouletteShareUrl);qr.make();qrRoot.innerHTML=qr.createSvgTag(6,4);
  }catch(error){qrRoot.innerHTML='<p>QRコードを作成できませんでした。<br>「URLをコピーする」をお使いください。</p>'}
  modal.hidden=false;requestAnimationFrame(()=>document.getElementById('rouletteCopyUrl')?.focus());
}
function openSharedAlphabetFromHash(){
  if(!location.hash.startsWith('#alphabet='))return false;
  try{
    const match=location.hash.match(/^#alphabet=([A-Za-z0-9_-]+)$/);
    if(!match)throw new Error('配布URLを読み込めませんでした');
    const config=decodeAlphabetShare(match[1]);
    openAlphabetTouch({level:config.level,mode:config.mode,shared:true});return true;
  }catch(error){
    console.warn('ALPHABET TOUCHの配布URLを読み込めませんでした',error);
    openAlphabetTouch({shared:true});
    document.getElementById('alphabetShareError').hidden=false;
    document.getElementById('alphabetOptions').hidden=true;
    return true;
  }
}
function openSharedGameFromHash(){
  if(location.hash.startsWith('#play='))return openSharedRouletteFromHash();
  if(location.hash.startsWith('#alphabet='))return openSharedAlphabetFromHash();
  return false;
}
document.querySelectorAll('[data-alphabet-mode]').forEach(button=>button.addEventListener('click',()=>{
  alphabetMode=normalizeAlphabetMode(button.dataset.alphabetMode);
  updateAlphabetModeButtons();updateAlphabetBestDisplay();
}));
document.querySelectorAll('[data-alphabet-level]').forEach(button=>button.addEventListener('click',()=>{
  alphabetLevel=normalizeAlphabetLevel(button.dataset.alphabetLevel);
  document.querySelectorAll('[data-alphabet-level]').forEach(option=>option.classList.toggle('selected',option===button));
  updateAlphabetBestDisplay();
}));
document.getElementById('alphabetStart')?.addEventListener('click',startAlphabetGame);
document.getElementById('alphabetBack')?.addEventListener('click',backFromAlphabet);
document.getElementById('alphabetSound')?.addEventListener('click',()=>{
  alphabetSoundEnabled=!alphabetSoundEnabled;updateAlphabetSoundButton();
  if(!alphabetSoundEnabled)cancelAlphabetSpeech();
  else speakAlphabetPrompt();
});
document.getElementById('alphabetBoard')?.addEventListener('click',event=>{
  const button=event.target.closest('[data-alphabet-letter]');if(button)chooseAlphabetLetter(button.dataset.alphabetLetter,button,event);
});
document.getElementById('alphabetRetry')?.addEventListener('click',startAlphabetGame);
document.getElementById('alphabetToSetup')?.addEventListener('click',()=>setAlphabetPhase('setup'));
