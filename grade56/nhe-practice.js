/* Uses the same card layout and ordering controls as Let's Try. */
window.NhePractice=(()=>{
 'use strict';
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function mount(app,items,options={}){
  const practice=CardPractice.create(),display={image:true,english:true,japanese:false};
  const section=app.querySelector('.nhe-content'),menu=section.querySelector('.nhe-sections'),heading=section.querySelector('.page-heading');
  const restaurant=options.book==='nh5'&&Number(options.unit)===6;
  const entry=document.createElement('button');entry.className='feature-tile';entry.innerHTML=restaurant?'<strong>WORDS</strong><p>発音練習</p>':'発音練習';
  const body=menu.querySelector('.nhe-section-body');body.replaceChildren(entry);
  const settings=document.createElement('section');settings.className='nhe-practice-settings';settings.hidden=true;
  settings.innerHTML='<h2>表示設定</h2>'+Object.entries({image:'絵',english:'英語',japanese:'日本語'}).map(([key,label])=>`<label><input type="checkbox" data-nhe-display="${key}" ${display[key]?'checked':''}> ${label}</label>`).join(' ')+practice.settings(true);
  app.querySelector('.nhe-sidebar').append(settings);
  const panel=document.createElement('section');panel.className='content-panel nhe-practice';panel.dataset.nhePractice='';panel.hidden=true;section.append(panel);
  let active=false;
  const phrases=options.book==='nh5'&&Number(options.unit)===7?travel({section,menu,heading,body}):restaurant?window.NheRestaurantPhrases?.mount({app,menu,heading,body,items}):null;
  function refresh(){
   phrases?.refresh();
   if(!active)return;
   const chosen=practice.arrange(items());
   panel.innerHTML=`<div class="feature-heading"><button class="back-button" aria-label="Unitメニューへ戻る" data-practice-back>◀</button><div><p>${escape(heading.querySelector('.eyebrow').textContent)}</p><h1>発音練習</h1></div><div class="feature-toolbar">使用 ${chosen.length}語 <button class="fullscreen-button" aria-label="全画面表示" data-practice-fullscreen>⛶</button></div></div><div class="feature-view"><div class="practice-scroll">${chosen.length?`<div class="practice-grid" data-layout="${practice.layout}">${chosen.map(c=>{
    const source=CardSet.source(c);
    return `<button class="practice-card ${display.image?'':'no-picture'}" data-speak="${escape(c.speech||c.english)}" aria-label="${escape(c.english)}を発音">${display.image?`<div class="practice-art">${source?`<img src="${escape(source)}" alt="">`:'<span>No image</span>'}</div>`:''}<div class="practice-label">${display.english?`<strong>${escape(c.english)}</strong>`:''}${display.japanese?`<small>${escape(c.japanese)}</small>`:''}</div></button>`;
   }).join('')}</div>`:'<p>左側のメニューで練習する単語を選んでください。</p>'}</div></div>`;
   CardPractice.fitLabels(app);
  }
  function close(){
   if(document.fullscreenElement===panel)document.exitFullscreen().catch(()=>{});
   window.speechSynthesis?.cancel();active=false;panel.classList.remove('fullscreen-content');panel.hidden=true;panel.replaceChildren();settings.hidden=true;menu.hidden=false;heading.hidden=false;CardPractice.fitLabels(app);
  }
  entry.addEventListener('click',()=>{active=true;menu.hidden=true;heading.hidden=true;settings.hidden=false;panel.hidden=false;refresh();panel.querySelector('[data-practice-back]').focus();});
  settings.addEventListener('change',event=>{
   const el=event.target;
   if(el.dataset.practiceSetting)practice.configure(el.dataset.practiceSetting,el.value);
   if(el.dataset.nheDisplay){display[el.dataset.nheDisplay]=el.checked;if(!Object.values(display).some(Boolean)){display[el.dataset.nheDisplay]=true;el.checked=true;}}
   refresh();
  });
  panel.addEventListener('click',async event=>{
   if(event.target.closest('[data-practice-back]')){close();entry.focus();return;}
   if(event.target.closest('[data-practice-fullscreen]')){
    if(panel.classList.contains('fullscreen-content'))panel.classList.remove('fullscreen-content');
    else try{if(document.fullscreenElement===panel)await document.exitFullscreen();else await panel.requestFullscreen();}catch{panel.classList.add('fullscreen-content');}
    return;
   }
   const card=event.target.closest('[data-speak]');
   if(card&&window.speechSynthesis){speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(card.dataset.speak);utterance.lang='en-US';utterance.rate=0.78;speechSynthesis.speak(utterance);}
  });
  panel.addEventListener('keydown',event=>{if(event.key==='Escape'&&panel.classList.contains('fullscreen-content'))panel.classList.remove('fullscreen-content');});
  return {refresh,close:()=>{phrases?.close();close();}};
 }
function travel({section,menu,heading,body}){
 const pairs=[
  ['行きたい場所をたずねる・答える','Where do you want to go?','I want to go to Shiga.'],
  ['行きたい理由をたずねる・答える','Why do you want to go to Shiga?','I want to go to Lake Biwa.'],
  ['そこで何をしたいかたずねる・答える','What do you want to do in Lake Biwa?','I want to go fishing.',"It's exciting."],
  ['ほかにしたいことをたずねる・答える','What else do you want to do?','I want to eat lunch there.','Sounds nice!'],
  ['季節と景色について話す','When do you want to go?','I want to go in fall.',"It's very colorful."]
 ];
 const entry=document.createElement('button');
 entry.className='feature-tile';entry.textContent='文で話そう';body.append(entry);
 const panel=document.createElement('section');panel.hidden=true;panel.className='travel7';section.append(panel);
 function close(){
  if(panel.hidden)return;
  window.speechSynthesis?.cancel();panel.hidden=true;menu.hidden=heading.hidden=false;entry.focus();
 }
 function show(index){
  const pair=pairs[index];
  panel.innerHTML=`<style>
 .travel7{color:#514943;overflow:auto;height:100%;padding:6px}
 .travel7 header{display:flex;gap:12px;align-items:center;margin-bottom:16px}
 .travel7 h2{font-size:clamp(18px,2vw,28px);margin:0}
 .travel7 .choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:14px}
 .travel7 button{font:inherit;color:inherit;background:white;border:2px solid #e7ded8;border-radius:18px;padding:16px;text-align:left;cursor:pointer;box-shadow:0 5px 12px #5643350c}
 .travel7 button:hover,.travel7 button:focus-visible{border-color:#80b7dc;background:#f2faff}
 .travel7 b{display:inline-grid;place-items:center;border-radius:50%;background:#fbe7ee;color:#835766;width:1.9em;height:1.9em;margin-right:8px}
 .travel7 small{font-weight:bold}
 .travel7 span{display:block;font-size:clamp(17px,1.35vw,23px);margin:8px 0 0 10px}
 .travel7 .line{display:flex;align-items:center;width:100%;font-size:clamp(20px,min(3.3vw,5vh),60px);line-height:1.25;margin:1.5vh 0;padding:2vh 1vw}
 .travel7 .line b{flex:none;font-size:.65em;margin-right:1em}
 .travel7 .line:first-child b,.travel7 header button{background:#dceffc;color:#416483}
 .travel7 header button{padding:8px 14px;border:none;border-radius:9px}
 </style><header><button aria-label="戻る">◀</button><h2>文で話そう　${pair?pair[0]:''}</h2></header>
 ${pair?'<div>'+pair.slice(1).map((line,i)=>`<button class="line" data-i="${i}"><b>${i===0||i===2&&index===3?'A':'B'}</b>${escape(line)}</button>`).join('')+'</div><p>英文を押すと、その文の発音が聞けます。</p>':
 '<div class="choices">'+pairs.map(([label,q,a],i)=>`<button data-i="${i}"><small><b>${i+1}</b>${label}</small><span>${q}</span><span>${a}</span></button>`).join('')+'</div>'}<p role="status"></p>`;
  panel.querySelector('header button').onclick=()=>{window.speechSynthesis?.cancel();if(pair)show();else close()};
  panel.querySelectorAll('[data-i]').forEach(btn=>btn.onclick=()=>{
   const i=Number(btn.dataset.i);
   if(!pair)return show(i);
   const status=panel.querySelector('[role=status]');
   const fail=()=>status.textContent='音声を再生できません。端末の英語音声を確認してください。';
   if(!window.speechSynthesis)return fail();
   speechSynthesis.cancel();status.textContent='';
   const u=new SpeechSynthesisUtterance(pair[i+1]);u.lang='en-US';u.rate=.78;
   u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))fail()};speechSynthesis.speak(u);
  });
  panel.scrollTop=0;panel.querySelector('header button').focus();
 }
 entry.onclick=()=>{menu.hidden=heading.hidden=true;panel.hidden=false;show()};
 return {close,refresh(){}};
}
 return {mount};
})();
