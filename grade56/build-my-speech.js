window.SpeechEditor=(()=>{
 'use strict';
 const esc=x=>window.SentenceCards.escape(x),roles=[['subject','だれが'],['negative','打ち消し'],['verb','何する'],['adjective','どんな'],['object','だれを・何を'],['place','どこ'],['time','いつ']];
 const speakerIcon='../grade34/assets/ui/originals/読み上げボタン.svg';
 function audioControls(ui,disabled=false,summary=false){
  const icon='../grade34/assets/ui/originals/音声ONOFFと読み方.svg',off=disabled?' disabled':'',clarity=summary?'1語ずつ区切って読む':'1枚ずつ区切って読む';
  return '<div class="talk-audio-controls"><div class="talk-icon-row"><button type="button" class="talk-icon-control talk-sound-toggle" data-sound aria-pressed="'+ui.sound+'" aria-label="'+(ui.sound?'音声を切る':'音声を入れる')+'" title="音声'+(ui.sound?'ON':'OFF')+'"'+off+'><span class="talk-svg-crop"><img src="'+icon+'" alt=""></span></button><button type="button" class="talk-icon-control talk-clarity-toggle" data-clear aria-pressed="'+ui.clearSpeech+'" aria-label="'+clarity+'" title="'+clarity+'"'+off+'><span class="talk-svg-crop second"><img src="'+icon+'" alt=""></span></button></div><label class="talk-speed-control"><span>速さ</span><select data-rate aria-label="'+(summary?'まとめの速さ':'速さ')+'"'+off+'>'+[[.55,'ゆっくり'],[.85,'ふつう'],[1.2,'はやめ']].map(([v,l])=>'<option value="'+v+'"'+(ui.rate===v?' selected':'')+'>'+l+'</option>').join('')+'</select></label></div>';
 }
 function mount(root,{preset,catalog,store}){
  root.dataset.speechUnit=preset.unitId;
  const basePreset=preset;
  const restored=store.load(basePreset);let state=restored.state,cards=null,summaryView=null,disposed=false,zoomOpen=false;
  const bookLabel={nh5:'NHE5',nh6:'NHE6',lt1:"Let’s Try! 1",lt2:"Let’s Try! 2"}[preset.book]||preset.book;
  root.innerHTML='<header class="speech-header"><div class="speech-heading"><small>'+esc(bookLabel)+' Unit '+preset.unit+'　'+esc(preset.title)+'</small><h1>BUILD MY SPEECH</h1></div><p data-speech-status role="status"></p></header><div class="speech-layout"><nav aria-label="話す内容"><div data-step-menu></div></nav><section class="speech-workspace" aria-label="文を作る"><div data-editor-controls></div><div class="talk-stage-wrap"><button type="button" class="talk-stage-zoom" data-zoom-toggle aria-expanded="false" aria-controls="speech-zoom" aria-label="文カードの大きさを調整">＋</button><button type="button" class="sentence-fullscreen fullscreen-button" data-speech-fullscreen aria-pressed="false" aria-label="全画面表示" title="全画面表示">⛶</button><div id="speech-zoom" class="talk-zoom-controls" hidden><label for="speech-zoom-range">大きさ <output data-zoom-output></output></label><input id="speech-zoom-range" data-zoom type="range" min="10" max="400" step="1" aria-label="文カードの大きさ"><button type="button" data-auto>元のサイズに戻す</button></div><div class="talk-stage" data-speech-stage></div></div><div class="speech-input-host"></div></section></div>';
  const status=root.querySelector('[data-speech-status]'),menu=root.querySelector('[data-step-menu]'),controls=root.querySelector('[data-editor-controls]'),stage=root.querySelector('[data-speech-stage]'),inputRoot=root.querySelector('.speech-input-host');
  status.textContent=restored.message;status.dataset.saved=String(restored.status==='saved');
  function notify(message){status.textContent=message;}
  const audio=window.SentenceAudio.create({root,getRate:()=>state.ui.rate,getEnabled:()=>state.ui.sound&&!(state.ui.stepId==='summary'&&state.ui.summaryReordering),onError:notify});
  let inputs;
  function bindInputs(){
   preset=window.SpeechModel.forState(basePreset,state);
   inputs?.dispose();
   inputs=window.SpeechInputs.mount(inputRoot,{preset,getState:()=>state,catalog,dispatch});
  }
  bindInputs();
  function dispatch(action){
   const focused=document.activeElement;const focusAttribute=focused&&root.contains(focused)?[...focused.attributes].find(a=>/^data-(speech-step|speech-optional|speech-choice|speech-slot|speech-variant|filter|rate|sound|clear|zoom|writing|reorder)$/.test(a.name)):null;
   const result=window.SpeechModel.reduce(basePreset,state,action);if(!result.ok){notify(result.error);return result;}
   state=result.state;const saved=store.save(basePreset,state);status.dataset.saved=String(saved.ok);notify(saved.ok?'✓ この端末に自動保存':saved.message);
   // Drafts save without replacing focused/composing inputs.
   if(action.type==='add-free-row'||action.type==='remove-free-row')bindInputs();
   if(action.type!=='draft'){render();if(focusAttribute)root.querySelector('['+focusAttribute.name+'="'+CSS.escape(focusAttribute.value)+'"]')?.focus({preventScroll:true});}return result;
  }
  async function copySpeech(){
   const text=window.SpeechModel.summaryText(preset,state),message=menu.querySelector('[data-speech-copy-status]'),fallback=menu.querySelector('[data-speech-copy-fallback]');
   fallback.hidden=true;message.hidden=false;message.textContent='コピーしています…';
   try{await navigator.clipboard.writeText(text);message.textContent='スピーチをコピーしました。MEMORIZE MY SPEECHの原稿欄に貼り付けてください。';notify('スピーチをコピーしました。');}
   catch{fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();message.textContent='文章を選択しました。手動でコピーしてください。';notify('自動コピーできなかったため、文章を選択しました。');}
  }
  function render(){
   if(disposed)return;audio.stop();cards?.dispose();cards=null;summaryView?.dispose();summaryView=null;
   let number=0;menu.innerHTML=preset.steps.map(s=>'<div class="speech-menu-item">'+(s.required?'<span class="speech-required-number">'+(++number)+'</span>':'<input type="checkbox" data-speech-optional="'+s.id+'" aria-label="'+esc(s.label)+'をまとめに入れる"'+(state.optionalEnabled[s.id]?' checked':'')+'>')+'<button type="button" data-speech-step="'+s.id+'" aria-current="'+(state.ui.stepId===s.id?'step':'false')+'">'+esc(s.label)+'</button></div>').join('')+(preset.expandFreeRows?'<button type="button" class="speech-add-free" data-add-free-row>＋ 自由英作を追加</button>':'')+'<button type="button" class="speech-summary-entry" data-speech-step="summary" aria-current="'+(state.ui.stepId==='summary'?'step':'false')+'">まとめ</button><button type="button" class="speech-copy-entry" data-copy-speech>スピーチをコピーする</button><p class="speech-copy-status" data-speech-copy-status role="status" hidden></p><textarea class="speech-copy-fallback" data-speech-copy-fallback aria-label="コピーするスピーチ" rows="5" readonly hidden></textarea>';
   const step=preset.steps.find(s=>s.id===state.ui.stepId);
   stage.classList.toggle('speech-summary-stage',!step);
   root.querySelector('.talk-stage-wrap').classList.toggle('speech-summary-wrap',!step);
   root.querySelector('[data-zoom-toggle]').hidden=!step;if(!step)zoomOpen=false;syncZoom();
   if(!step){inputs.render('');summaryView=window.SpeechSummary.mount(stage,{preset,getState:()=>state,dispatch,audio,toolbar:controls,audioControls,speakerIcon});summaryView.render();return;}
   const slots=window.SpeechModel.editableSlots(preset,state,step.id);
   controls.innerHTML='<div class="talk-topbar"><div class="talk-rules speech-rules" aria-label="文の組み立ての色分け">'+roles.map(([role,label])=>'<span class="talk-rule role-'+role+'">'+label+'</span>').join('')+'</div>'+audioControls(state.ui)+'</div><div class="speech-tools"><strong>'+esc(step.label)+'</strong><button type="button" data-reset'+(!preset.slots.some(s=>s.ownerStepId===step.id)&&!step.variants?' disabled':'')+'>↺ この文をもどす</button></div>'+(step.variants?'<div class="speech-variants">'+step.variants.map(v=>'<button type="button" data-speech-variant="'+v.id+'" aria-pressed="'+(state.stepVariants[step.id]===v.id)+'">'+esc(v.label)+'</button>').join('')+'</div>':'');
   if(state.extraFreeRows?.some(n=>step.id==='free-'+n)){
    controls.querySelector('.speech-tools').insertAdjacentHTML('beforeend','<button type="button" data-remove-free-row>この自由英作欄を削除</button>');
   }
   cards=window.SentenceCards.create({root,resolveImage:t=>t.imageUrl||catalog.card(t.cardId)?.imageUrl||'',iconUrl:speakerIcon,audio:{speak:(text,element)=>audio.speak(text,element.isConnected?element:stage.querySelector('[data-speech-slot="'+CSS.escape(state.ui.slotId)+'"]')),sentence:(text,parts,element)=>audio.sentence(text,parts,element,state.ui.clearSpeech)},contractions:preset.contractions,onSelect(id){
    const openSentenceInput=!state.slotValues[id]&&slots.some(s=>s.id===id&&s.inputType==='free-sentence');
    dispatch({type:'ui',patch:{slotId:id,inputOpen:openSentenceInput}});
    if(openSentenceInput)inputRoot.querySelector('[data-word-input]')?.focus();
   },onLayout:fit});
   const sentences=window.SpeechModel.stepSentences(preset,state,step.id,{includeEmptySlots:true});
   stage.innerHTML='<div class="speech-sentences">'+sentences.map(s=>cards.row(s.tokens,s.punctuation)).join('')+'</div>';
   stage.querySelectorAll('.talk-sentence-row').forEach((row,index)=>{const sentence=sentences[index],speaker=row.querySelector('[data-talk-sentence]');speaker.dataset.talkSentence=sentence.text;speaker.dataset.talkParts=JSON.stringify(sentence.parts);speaker.disabled=!sentence.text;
    const buttons=row.querySelectorAll('.talk-card');sentence.tokens.forEach((token,i)=>{if(token.placeholder){const button=buttons[i];button.dataset.speechPlaceholder='true';button.dataset.talkSpeech='';button.querySelector('.talk-card-word').textContent=token.placeholderLabel;}});
   });
   stage.querySelectorAll('[data-talk-selection-key]').forEach(b=>{b.dataset.speechSlot=b.dataset.talkSelectionKey;b.setAttribute('aria-pressed',String(b.dataset.speechSlot===state.ui.slotId));b.setAttribute('aria-label',b.textContent.trim()+' を入れ替える');b.closest('[data-talk-token-slot]').classList.add('speech-editable-slot');});
   stage.querySelectorAll('.talk-card').forEach(b=>{const word=b.querySelector('.talk-card-word')?.textContent||'';if([...word].length>60)b.dataset.longWord='true';else if(preset.unitId==='nh6:6'&&word.trim().split(/\s+/).length<=2&&[...word].length<=32)b.dataset.fitSingleLine='true';});
   cards.bind(stage);inputs.render(slots.some(s=>s.id===state.ui.slotId)?state.ui.slotId:slots[0]?.id||'');requestAnimationFrame(fit);
  }
  function syncZoom(){
   const value=state.ui.zoomPercent??Math.round((Number(stage.firstElementChild?.style.zoom)||1)*100);
   root.querySelector('.talk-zoom-controls').hidden=!zoomOpen;root.querySelector('[data-zoom-toggle]').setAttribute('aria-expanded',String(zoomOpen));
   root.querySelector('[data-zoom]').value=value;root.querySelector('[data-zoom-output]').textContent=value+'%'+(state.ui.zoomPercent===null?'（自動）':'');
  }
  function fit(){
   if(disposed||!cards)return;let scale=cards.fit(stage,state.ui.zoomPercent),wrap=false;
   // Long two-word custom phrases must wrap if the one-line fitter reaches its readable limit.
   stage.querySelectorAll('[data-fit-single-line]').forEach(card=>{const label=card.querySelector('.talk-card-word');if(label.scrollWidth>label.clientWidth){delete card.dataset.fitSingleLine;wrap=true;}});
   if(wrap)scale=cards.fit(stage,state.ui.zoomPercent);
   // Auto-fit never makes long words microscopic; overflow stays inside the stage.
   if(state.ui.zoomPercent===null){const sizes=[...stage.querySelectorAll('.talk-card-word')].map(el=>parseFloat(getComputedStyle(el).fontSize));const minimum=Math.min(...sizes);if(minimum&&minimum*scale<14)stage.firstElementChild.style.zoom=String(Math.max(scale,14/minimum));}
   syncZoom();
  }
  function click(e){const b=e.target.closest('button');if(!b||!root.contains(b))return;
   if(b.dataset.speechStep){zoomOpen=false;dispatch({type:'ui',patch:{stepId:b.dataset.speechStep}});}
   else if(b.hasAttribute('data-add-free-row')){
    dispatch({type:'add-free-row'});
    inputRoot.querySelector('[data-word-input]')?.focus();
   }
   else if(b.hasAttribute('data-remove-free-row')&&window.confirm('この自由英作欄を削除しますか？')){
    dispatch({type:'remove-free-row',stepId:state.ui.stepId});
    menu.querySelector('[aria-current="step"]')?.focus();
   }
   else if(b.hasAttribute('data-copy-speech'))copySpeech();
   else if(b.dataset.speechVariant)dispatch({type:'variant',stepId:state.ui.stepId,variantId:b.dataset.speechVariant});
   else if(b.hasAttribute('data-sound'))dispatch({type:'ui',patch:{sound:!state.ui.sound}});
   else if(b.hasAttribute('data-clear'))dispatch({type:'ui',patch:{clearSpeech:!state.ui.clearSpeech}});
   else if(b.hasAttribute('data-auto'))dispatch({type:'ui',patch:{zoomPercent:null}});
   else if(b.hasAttribute('data-zoom-toggle')){zoomOpen=!zoomOpen;syncZoom();}
   else if(b.hasAttribute('data-reset')){if(window.confirm('この文を初期の内容にもどします。'+(state.ui.stepId==='origin'?'生産国を使うほかの文にも反映されます。':state.ui.stepId==='save'?'動物を使うほかの文にも反映されます。':'')+'よろしいですか？'))dispatch({type:'reset-step',stepId:state.ui.stepId});}
   else if(b.hasAttribute('data-speech-fullscreen'))toggleFullscreen();
  }
  function change(e){if(e.target.matches('[data-speech-optional]'))dispatch({type:'optional',stepId:e.target.dataset.speechOptional,enabled:e.target.checked});else if(e.target.matches('[data-rate]'))dispatch({type:'ui',patch:{rate:Number(e.target.value)}});else if(e.target.matches('[data-zoom]'))dispatch({type:'ui',patch:{zoomPercent:Number(e.target.value)}});}
  function expanded(value){root.classList.toggle('speech-expanded',value);const b=root.querySelector('[data-speech-fullscreen]');b.setAttribute('aria-pressed',String(value));b.setAttribute('aria-label',value?'全画面を解除':'全画面表示');b.title=b.getAttribute('aria-label');fit();}
  async function toggleFullscreen(){
   if(root.classList.contains('speech-expanded')){expanded(false);if(document.fullscreenElement)try{await document.exitFullscreen();}catch{}return;}
   expanded(true);if(root.requestFullscreen)try{await root.requestFullscreen();}catch{/* App-level expanded layout remains available. */}
  }
  function fullscreenchange(){expanded(document.fullscreenElement===root);}
  function keydown(e){if(e.key!=='Escape')return;if(zoomOpen){zoomOpen=false;syncZoom();root.querySelector('[data-zoom-toggle]').focus();}if(root.classList.contains('speech-expanded')){expanded(false);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});}}
  // A hidden Unit tile keeps its draft, but stops reading aloud until the teacher returns.
  const frame = window.frameElement;
  const frameObserver = frame?.matches('.speech-editor-frame') ? new ResizeObserver(([entry]) => {
   if (entry.contentRect.width === 0) audio.stop();
   else fit();
  }) : null;
  if (frameObserver) {
   root.classList.add('speech-in-unit');
   frameObserver.observe(frame);
  }
  function pause(){audio.stop();cards?.dispose();cards=null;}
  function visibility(){if(document.hidden)pause();else render();}
  function pageshow(){if(!disposed)render();}
  root.addEventListener('click',click);root.addEventListener('change',change);window.addEventListener('resize',fit);document.addEventListener('fullscreenchange',fullscreenchange);document.addEventListener('keydown',keydown);document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',pause);window.addEventListener('pageshow',pageshow);render();
  return {getState:()=>JSON.parse(JSON.stringify(state)),dispatch,dispose(){disposed=true;frameObserver?.disconnect();audio.dispose();cards?.dispose();summaryView?.dispose();inputs.dispose();root.removeEventListener('click',click);root.removeEventListener('change',change);window.removeEventListener('resize',fit);document.removeEventListener('fullscreenchange',fullscreenchange);document.removeEventListener('keydown',keydown);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',pause);window.removeEventListener('pageshow',pageshow);}};
 }
 return {mount};
})();
(()=>{
 const root=document.querySelector('#speech-app');if(!root)return;
 try{
  const query=new URLSearchParams(location.search),book=query.get('book'),unit=query.get('unit');
  if(!window.SpeechPresets.list().some(p=>p.book===book&&String(p.unit)===unit))throw Error('このUnitの教材はまだありません。');
  const catalog=window.SpeechCatalog.create({data:window.DEKIRU_DATA,source:window.CardSet.source,countries:window.WorldCountries,search:window.WorldSearch.find,sourceBase:new URL('../grade34/',location.href).href,assetBase:new URL('assets/build-my-speech/',location.href).href});
  const preset=window.SpeechPresets.get(book,unit,catalog);
  window.SpeechEditor.mount(root,{preset,catalog,store:window.SpeechStore.create()});
 }catch(error){root.textContent='教材を開けませんでした。'+error.message;}
})();
