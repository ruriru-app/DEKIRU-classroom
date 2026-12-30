/* Uses the same card layout and ordering controls as Let's Try. */
window.NhePractice=(()=>{
 'use strict';
 const layoutLabels = {1: '1枚ずつ', 3: '3枚ずつ', 5: '5枚ずつ', list: '一覧'};
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function mount(app,items,options={}){
  const practice=CardPractice.create(layoutLabels, '表示順'),display={image:true,english:true,japanese:false};
  const section=app.querySelector('.nhe-content'),workspace=section.parentElement;
  const menu=app.querySelector('.unit-menu');
  const wordPanel=menu.querySelector('#unit-words'),sidebar=wordPanel.querySelector('.nhe-sidebar');
  const panel=wordPanel.querySelector('[data-nhe-practice]');
  const scroll=panel.querySelector('.practice-scroll'),count=panel.querySelector('[data-practice-count]');
  const toggle=wordPanel.querySelector('.word-settings-toggle');
  const phrasePanel=menu.querySelector('#unit-phrases');
  const phraseEntries=phrasePanel.querySelector('.unit-phrase-entries');
  const restaurant=options.book==='nh5'&&Number(options.unit)===6;

  const picker = sidebar.querySelector('.unit-word-picker');
  function fitPicker() {
    if (!sidebar.isConnected || sidebar.parentElement !== wordPanel || !sidebar.getClientRects().length) return;
    // Measure the narrow arrangement before deciding whether a second column is needed.
    wordPanel.classList.remove('two-word-columns');
    const bottom = picker.getBoundingClientRect().bottom + window.scrollY;
    const padding = parseFloat(getComputedStyle(sidebar).paddingBottom);
    wordPanel.classList.toggle('two-word-columns', bottom + padding > document.documentElement.clientHeight);
  }

  // The restaurant activity shares the Unit's current vocabulary selection.
  function openPractice(view,withPicker) {
   conversation.setVisible(false);
   if(withPicker)workspace.prepend(sidebar);
   menu.hidden=true;workspace.hidden=false;view.hidden=false;
  }
  function closePractice(view,trigger) {
   if(view.hidden)return;
   view.hidden=true;
   if(workspace.contains(sidebar))wordPanel.insertBefore(sidebar,panel);
   workspace.hidden=true;menu.hidden=false;trigger.focus();
   if(!phrasePanel.hidden)conversation.setVisible(true);
   fitPicker();
  }
  const settings=document.createElement('section');settings.className='nhe-practice-settings';
  settings.innerHTML='<div class="word-display-options"><h2>表示設定</h2>'+Object.entries({image:'絵',english:'英語',japanese:'日本語'}).map(([key,label])=>`<label><input type="checkbox" data-nhe-display="${key}" ${display[key]?'checked':''}> ${label}</label>`).join(' ')+'</div>'+practice.settings();
  sidebar.querySelector('.unit-word-tools').append(settings);
  const phrases=restaurant?window.NheRestaurantPhrases?.mount({section,body:phraseEntries,items,openPractice,closePractice}):null;
  const conversation=talk(phrasePanel,Number(options.unit),options.book);
  conversation.setVisible(!phrasePanel.hidden);
  let needsRender=true;

  function cardButton(card){
   const past=options.book==='nh6'&&card.category==='past_actions'&&GradeSixPast[card.english];
   const source=CardSet.source(past?DEKIRU_DATA.cards.find(c=>c.english===past&&c.category.startsWith('actions_'))||card:card);
   return `<button type="button" class="practice-card ${display.image?'':'no-picture'}" data-speak="${escape(card.speech||card.english)}" aria-label="${escape(card.english)}を発音">
     ${display.image?`<span class="practice-art">${source?`<img class="${past?'talk-image-sepia':''}" src="${escape(source)}" alt="" loading="lazy" decoding="async">`:'<span>No image</span>'}</span>`:''}
     <span class="practice-label">${display.english?`<strong>${escape(card.english)}</strong>`:''}${display.japanese?`<small>${escape(card.japanese)}</small>`:''}</span>
   </button>`;
  }
  function renderCards(){
   if(wordPanel.hidden||!needsRender)return;
   const chosen=practice.arrange(items());
   count.textContent='使用 '+chosen.length+'語';
   scroll.innerHTML=chosen.length
    ? `<div class="practice-grid" data-layout="${practice.layout}">${chosen.map(cardButton).join('')}</div>`
    : '<p>「使用する単語を選ぶ」で練習する単語を選んでください。</p>';
   needsRender=false;
   CardPractice.fitLabels(panel);
  }
  function refresh(){
   phrases?.refresh();
   needsRender=true;
   renderCards();
  }
  function tabChanged(){
   conversation.setVisible(!phrasePanel.hidden);
   if(wordPanel.hidden)window.speechSynthesis?.cancel();
   else { fitPicker(); renderCards(); }
  }
  const statusObserver = new MutationObserver(fitPicker);
  statusObserver.observe(sidebar.querySelector('.unit-saved-tools'), {childList:true, subtree:true, characterData:true});
  window.addEventListener('resize', fitPicker);
  document.fonts?.ready.then(fitPicker);
  function close(){
   statusObserver.disconnect();
   window.removeEventListener('resize', fitPicker);
   phrases?.close();conversation.close();
   if(document.fullscreenElement===panel)document.exitFullscreen().catch(()=>{});
   window.speechSynthesis?.cancel();
   scroll.replaceChildren();CardPractice.fitLabels(panel);
  }
  toggle.addEventListener('click',()=>{
   toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
   fitPicker();
  });
  settings.addEventListener('change',event=>{
   const el=event.target;
   if(el.dataset.practiceSetting)practice.configure(el.dataset.practiceSetting,el.value);
   if(el.dataset.nheDisplay){display[el.dataset.nheDisplay]=el.checked;if(!Object.values(display).some(Boolean)){display[el.dataset.nheDisplay]=true;el.checked=true;}}
   refresh();
  });
  panel.addEventListener('click',async event=>{
   if(event.target.closest('[data-practice-fullscreen]')){
    if(panel.classList.contains('fullscreen-content'))panel.classList.remove('fullscreen-content');
    else try{if(document.fullscreenElement===panel)await document.exitFullscreen();else await panel.requestFullscreen();}catch{panel.classList.add('fullscreen-content');}
    return;
   }
   const card=event.target.closest('[data-speak]');
   if(card&&window.speechSynthesis){speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(card.dataset.speak);utterance.lang='en-US';utterance.rate=0.78;speechSynthesis.speak(utterance);}
  });
  panel.addEventListener('keydown',event=>{if(event.key==='Escape'&&panel.classList.contains('fullscreen-content'))panel.classList.remove('fullscreen-content');});
  fitPicker();
  renderCards();
  return {refresh,tabChanged,close};
 }
function talk(folder,unit,book){
 const model=book==='nh6'?GradeSixTalk(unit):unit===7?null:GradeFiveTalk(unit);
 const places=[
 ['Shiga','滋賀','Lake Biwa','lake','in'],['Aichi','愛知','Nagoya','city','in'],['Gifu','岐阜','Takayama','mountain','in'],['Kyoto','京都','Arashiyama','forest','in'],['Osaka','大阪','Osaka Castle','castle','at'],['Hokkaido','北海道','Sapporo','city','in'],['Okinawa','沖縄','Ishigaki Island','island','on'],['Tokyo','東京','Ueno Park','park','in'],['Nara','奈良','Nara Park','park','in'],['Kanagawa','神奈川','Yokohama','city','in']
 ];
 const activities=[['go fishing','go camping','go shopping','go hiking','swim','eat lunch'],['eat lunch','go shopping','go fishing','go hiking','swim','go camping']];
 const impressions=DEKIRU_DATA.cards.filter(c=>c.category==='impressions'&&!['favorite','international'].includes(c.english)).map(c=>c.english);
 const titles=model?model.lessons.map(x=>x.title):['行きたい場所','行きたい理由','そこで何をしたいか','ほかにしたいこと','季節と景色'];
 const labels=model?Object.fromEntries(Object.entries(model.slots).map(([k,s])=>[k,s.label])):{place:'行きたい場所',action:'したいこと',feeling:'感想・様子',season:'季節'};
 const roles=model?Object.fromEntries(Object.entries(model.slots).map(([k,s])=>[k,s.role])):{place:'place',action:'verb',feeling:'adjective',season:'time'};
 const categories=model?model.lessons.map(x=>x.keys):[['place'],['place'],['action','feeling','place'],['action'],['season','feeling']];
 const symbols={Where:'📍',Why:'❓',When:'📅',to:'→',do:'•',in:'◎',at:'📍',on:'⬆',there:'📍',else:'＋',Sounds:'👂',"It's":'•',very:'↑',city:'🏙',castle:'🏯',park:'🌳'};
 const art=new Map();
 for(const c of DEKIRU_DATA.cards)if(!art.has(c.english)&&c.image)art.set(c.english,CardSet.source(c));
 art.set('What','../grade34/assets/cards/lets_try/what.png');
 let destination=0,index=0,kind='',sound=true,split=false,rate=.75,cards,observer;
 const chosen=['go fishing','eat lunch'],feelings=['exciting','colorful'];
 let season='fall';
 const panel=folder.querySelector('.travel7');
 const topicList=folder.querySelector('.phrase-topics');
 const topicToggle=folder.querySelector('.phrase-topic-toggle');
 let visible=false;
 const audio=SentenceAudio.create({root:panel,getRate:()=>rate,getEnabled:()=>sound,onError:m=>{const s=panel.querySelector('[role=status]');if(s)s.textContent=m}});
 const topics=titles.map((title,i)=>{
  const button=document.createElement('button');
  button.type='button';button.className='phrase-topic';button.setAttribute('aria-controls','phrase-practice');
  button.innerHTML='<strong>'+escape((i+1)+'　'+title)+'</strong><span class="phrase-example" lang="en"></span>';
  button.onclick=()=>{
   show(i);
   if(topicToggle.offsetWidth){topicToggle.setAttribute('aria-expanded','false');topicToggle.focus();}
  };
  topicList.append(button);
  return button;
 });
 panel.id='phrase-practice';
 topicToggle.onclick=()=>topicToggle.setAttribute('aria-expanded',String(topicToggle.getAttribute('aria-expanded')!=='true'));
 function updateTopics(){
  topics.forEach((button,i)=>{
   button.setAttribute('aria-pressed',String(i===index));
   const example=lines(i).slice(0,2).map((words,j)=>{
    const punctuation=model?model.lessons[i].rows[j].at(-1):(j?'.':'?');
    return '<span>'+escape(words.map(w=>w.word).join(' ')+punctuation)+'</span>';
   }).join('');
   button.querySelector('.phrase-example').innerHTML=example;
  });
 }
 function clear(){observer?.disconnect();cards?.dispose();audio.stop();}
 function setVisible(next){
  if(visible===next)return;
  visible=next;
  if(visible){show(index);return;}
  clear();panel.classList.remove('wide');
  if(document.fullscreenElement===panel)document.exitFullscreen().catch(()=>{});
  panel.replaceChildren();topicToggle.setAttribute('aria-expanded','false');
 }
 function close(){setVisible(false);audio.dispose();}
 function token(word,role='neutral',selectionKey='',pic=word,symbol=symbols[pic]){
  return {word,role,selectionKey,image:symbols[pic]&&pic!=="city"&&pic!=="park"&&pic!=="castle"?null:art.get(pic),symbol:symbol||'•'};
 }
 function lines(n){
  if(model)return model.lines(n);
  const [pref,jp,spot,pic,prep]=places[destination];
  const dest=token(pref,'place','place',null,jp),site=token(spot,'place','place',pic);
  const v=w=>token(w,'verb'),s=w=>token(w,'subject'),t=token;
  const q=[t('do'),s('you'),v('want'),t('to')],a=[s('I'),v('want'),t('to')];
  const act=()=>chosen[n-2].split(' ').map((w,i)=>t(w,i?'object':'verb','action'));
  const adj=i=>t(feelings[i],'adjective','feeling');
  switch(n){
   case 0:return [[t('Where'),...q,v('go')],[...a,v('go'),t('to'),dest]];
   case 1:return [[t('Why'),...q,v('go'),t('to'),dest],[...a,v('go'),t('to'),site]];
   case 2:return [[t('What'),...q,t('do','verb','',null,'⚡'),t(prep),site],[...a,...act()],[t("It's",'subject'),adj(0)]];
   case 3:return [[t('What'),t('else'),...q,t('do','verb','',null,'⚡')],[...a,...act(),t('there','place')],[t('Sounds','verb'),t('nice','adjective')]];
   case 4:return [[t('When'),...q,v('go')],[...a,v('go'),t('in'),t(season,'time','season')],[t("It's",'subject'),...(feelings[1]==='colorful'?[t('very')]:[]),adj(1)]];
  }
 }
 function choices(){
  const list=model?model.options(kind):kind==='place'?places.map(p=>p[0]):kind==='action'?activities[index-2]:kind==='season'?['spring','summer','fall','winter']:impressions;
  const current=model?model.values[kind]:kind==='place'?places[destination][0]:kind==='action'?chosen[index-2]:kind==='season'?season:feelings[index===4?1:0];
  const tray=panel.querySelector('.tray');
  tray.innerHTML=categories[index].map(k=>`<button class="role-${roles[k]}" data-kind="${k}" aria-pressed="${k===kind}">${labels[k]}</button>`).join('')+'<div class="rail">'+list.map((w,i)=>{
   const pic=model?model.preview(w):kind==='place'?null:art.get(w.split(' ').at(-1));
   return `<button class="role-${roles[kind]}" data-pick="${i}" aria-pressed="${current===w}">${pic?'<img src="'+escape(pic)+'" alt="">':'<b>'+(model?model.symbol(w):places[i][1])+'</b>'}<span>${w}</span></button>`;
  }).join('')+'</div>';
  tray.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>select(b.dataset.kind));
  tray.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.pick,w=list[i],rail=b.parentElement,x=rail.scrollLeft;
   if(model)model.pick(kind,w);else if(kind==='place'){destination=i;}else if(kind==='action')chosen[index-2]=w;else if(kind==='season')season=w;else feelings[index===4?1:0]=w;
   renderRows();updateTopics();tray.querySelectorAll('[data-pick]').forEach(el=>el.setAttribute('aria-pressed',el===b));rail.scrollLeft=x;if(w!=="なし")audio.speak(model?model.voice(w):w,b);
  });
  const active=tray.querySelector('.rail [aria-pressed=true]');if(active)active.parentElement.scrollLeft=active.offsetLeft-20;
 }
 function select(k){kind=k;choices();mark()}
 function mark(){panel.querySelectorAll('[data-talk-selection-key]').forEach(b=>b.classList.toggle('target',b.dataset.talkSelectionKey===kind))}
 function renderRows(){
  audio.stop();
  const stage=panel.querySelector('.board'),rows=lines(index);
  const row=i=>cards.row(rows[i],model?model.lessons[index].rows[i].at(-1):i===0?'?':i===2&&index===3?'!':'.');
  stage.innerHTML='<div class="pair">'+row(0)+'<div class="answer">'+row(1)+(rows[2]?row(2):'')+'</div></div>';
  cards.bind(stage);mark();layout();
 }
 function layout(){
  const board=panel.querySelector('.board');if(!visible||!board?.firstElementChild)return;
  const pair=board.firstElementChild;
  pair.classList.toggle('stack',board.clientWidth<1350||index!==0||!!model);
  cards.fit(board);
 }
 function syncFullscreenButton(){
  const full=panel.querySelector('[data-full]');
  if(!full)return;
  const on=document.fullscreenElement===panel||panel.classList.contains('wide');
  full.setAttribute('aria-pressed',String(on));
  full.textContent=on?'全画面を終了':'全画面';
 }
 async function toggleFullscreen(){
  if(document.fullscreenElement===panel)await document.exitFullscreen();
  else if(panel.classList.contains('wide'))panel.classList.remove('wide');
  else try{await panel.requestFullscreen();}catch{panel.classList.add('wide');}
  syncFullscreenButton();
 }
 function show(n){
  const refocus=panel.querySelector('[data-prev]:focus')?'[data-prev]':panel.querySelector('[data-next]:focus')?'[data-next]':null;
  clear();index=n;kind=categories[n][0];updateTopics();
  panel.innerHTML=`<div class="sub"><h2>${n+1}　${escape(titles[n])}</h2><div class="lesson-nav">
    <button type="button" data-prev aria-label="前の練習">◀</button><button type="button" data-next aria-label="次の練習">▶</button>
    <button type="button" data-full>全画面</button></div></div>
   <div class="tbar"><div class="role-key">${['subject','negative','verb','adjective','object','place','time'].map((r,i)=>'<b class="role-'+r+'">'+['だれが','打ち消し','何する','どんな','だれを・何を','どこ','いつ'][i]+'</b>').join('')}</div><div class="controls"><button aria-label="音声" aria-pressed="${sound}">🔊</button><button aria-label="一語ずつ読む" aria-pressed="${split}">１語ずつ</button><select aria-label="速さ"><option value=".55">とてもゆっくり</option><option value=".75">ゆっくり</option><option value="1">ふつう</option></select></div></div>
   <div class="board"></div><div class="tray"></div><span class="phrase-status" role="status"></span>`;
  const [mute,segments]=panel.querySelectorAll('.controls button'),speed=panel.querySelector('select');
  speed.value=String(rate).replace(/^0\./,'.');speed.onchange=()=>rate=+speed.value;
  mute.onclick=()=>{sound=!sound;audio.stop();mute.setAttribute('aria-pressed',sound)};
  segments.onclick=()=>{split=!split;segments.setAttribute('aria-pressed',split)};
  panel.querySelector('[data-prev]').onclick=()=>show((index+titles.length-1)%titles.length);
  panel.querySelector('[data-next]').onclick=()=>show((index+1)%titles.length);
  panel.querySelector('[data-full]').onclick=toggleFullscreen;
  syncFullscreenButton();
  cards=SentenceCards.create({root:panel,resolveImage:t=>t.image,iconUrl:'../grade34/assets/ui/originals/読み上げボタン.svg',audio:{speak:audio.speak,sentence:(text,parts,b)=>audio.sentence(text,parts,b,split)},onSelect:select,contractions:{"it's":['It','is'],"don't":['do','not'],"can't":['can','not'],"i'm":['I','am'],"i'd":['I','would'],"what's":['What','is'],"let's":['let','us']},onLayout:layout});
  renderRows();choices();observer=new ResizeObserver(layout);observer.observe(panel.querySelector('.board'));
  if(refocus)panel.querySelector(refocus).focus({preventScroll:true});
 }
 panel.addEventListener('fullscreenchange',syncFullscreenButton);
 panel.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&panel.classList.contains('wide')){panel.classList.remove('wide');syncFullscreenButton();}
 });
 return {setVisible,close};
}
 return {mount};
})();