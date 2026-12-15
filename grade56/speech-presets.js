/* Lesson content only; factories are lazy so Unit menus can use list() alone. */
window.SpeechPresets=(()=>{
 'use strict';
 const c=(id,label,insertText=label,category='')=>({id,label,insertText,category});
 const selection=choice=>({kind:'choice',...choice});
 function grade5unit5(catalog){
  const distances=['number_001','number_002','number_003'].map(id=>catalog.card(id,{category:'ブロック数'})).filter(Boolean);
  const directions=[
   ['direction_004','right'],
   ['direction_005','left']
  ].map(([ref,id])=>catalog.card(ref,{id,label:id,insertText:id,speechText:id,category:'方向'})).filter(Boolean);
  const choiceSets={distances,directions};
  const slot=(id,ownerStepId,choiceSetId,initial)=>({id,ownerStepId,inputType:'picture-card',choiceSetId,defaultValue:selection(choiceSets[choiceSetId].find(c=>c.id===initial)),allowMyWords:false});
  const slots=[
   slot('distance','blocks','distances','number_001'),
   slot('turnDirection','turn','directions','right'),
   slot('sideDirection','side','directions','right')
  ];
  const fixedPictures={Go:'action5_016',straight:'direction_002',Turn:'direction_003',You:'person_002',see:'action5_018'};
  const w=(word,role)=>({word,role,cardRef:fixedPictures[word]||''}),s=(slotId,role)=>({slotId,role,editable:true});
  const sentence=(id,tokens)=>({id:id+'.main',tokens,punctuation:'.'});
  const step=(id,label,tokens)=>({id,label,required:true,sentences:[sentence(id,tokens)]});
  const steps=[
   step('blocks','まっすぐ～ブロック進んでください。',[w('Go','verb'),w('straight','verb'),w('for','place'),s('distance','place'),{word:'block',role:'place',cardRef:'direction_009',wordByChoice:{slotId:'distance',values:{number_001:'block',number_002:'blocks',number_003:'blocks'}}}]),
   step('little','ほんの少しまっすぐ進んでください。',[w('Go','verb'),w('straight','verb'),w('for','place'),w('just','place'),w('a','place'),w('little','place'),w('bit','place')]),
   step('turn','右/左に曲がってください。',[w('Turn','verb'),s('turnDirection','place')]),
   step('side','あなたの右/左側に見えます。',[w('You','subject'),w('can','verb'),w('see','verb'),w('it','object'),w('on','place'),w('your','place'),s('sideDirection','place')])
  ];
  return {schemaVersion:1,unitId:'nh5:5',book:'nh5',unit:5,title:"Let's go to the zoo.",steps,slots,choiceSets,contractions:{}};
 }
 function unit5(catalog){
  const pairs={clothes_006:'pair of pants',clothes_007:'pair of jeans',clothes_010:'pair of gloves',clothes_011:'pair of socks',clothes_012:'pair of shoes',clothes_018:'pair of boots',clothes_019:'pair of glasses',stationery_009:'pair of scissors',item_005:'pair of soccer shoes'};
  const groups=[['clothes',20,'衣類'],['stationery',16,'文房具'],['item',61,'身の回りのもの']];
  const belongings=groups.flatMap(([prefix,count,label])=>Array.from({length:count},(_,i)=>{
   const id=prefix+'_'+String(i+1).padStart(3,'0');return catalog.card(id,{category:label,...(pairs[id]?{insertText:pairs[id]}:{})});
  })).filter(Boolean);
  const regions=[['asia','アジア','Asia'],['europe','ヨーロッパ','Europe'],['africa','アフリカ','Africa'],['north-america','北アメリカ','North America'],['south-america','南アメリカ','South America'],['oceania','オセアニア','Oceania'],['antarctica','南極','Antarctica']].map(([id,ja,en])=>c(id,ja+' / '+en,en));
  const favoriteAspect=[catalog.card('color_000',{id:'color',label:'color',insertText:'color'}),catalog.card('shape_000',{id:'shape',label:'shape',insertText:'shape',imageUrl:catalog.imageUrl('../grade34/assets/cards/shapes/shape_000.png')}),...['design','size','texture','material'].map(id=>({...c(id,id),imageUrl:catalog.artwork(id)}))];
  const givers=[
   ['mother','family_005'],['father','family_004'],['friend','person_013'],['brother','family_009'],['sister','family_011'],
   ['grandfather','family_001'],['grandmother','family_002'],['aunt','family_008'],['uncle','family_007'],['cousin','family_012'],['parents','family_006'],['grandparents','family_003']
  ].map(([id,ref])=>catalog.card(ref,{id,label:id,insertText:'My '+id}));
  const places=[catalog.card('town_037',{id:'mall',label:'at a shopping mall',insertText:'at a shopping mall'}),c('kyoto','in Kyoto'),c('online','online')];
  const actions=[['eat','action5_021'],['see','action5_018'],['visit','action6_012'],['buy','action5_022']].map(([id,ref])=>catalog.card(ref,{id,label:id,insertText:id}));
  const countries=catalog.allCountries(),targets=[c('sushi','sushi')];
  const choiceSets={belongings,regions,favoriteAspect,givers,places,actions,countries,targets};
  const slot=(id,ownerStepId,inputType,choiceSetId,initial,allowMyWords,hint)=>({id,ownerStepId,inputType,choiceSetId,defaultValue:selection(choiceSets[choiceSetId].find(c=>c.id===initial)),allowMyWords,myWordsGroupId:id,hint});
  const slots=[
   slot('belonging','belonging','picture-card','belongings','clothes_002',true,'自分の持ち物を英語で入力しよう。'),
   slot('originCountry','origin','country-search','countries','JPN',false,'日本語や英語で国名を検索しよう。'),
   slot('region','region','list','regions','asia',true,'エリア名を英語で入力しよう。'),
   slot('nearbyCountry','nearby','country-search','countries','CHN',false,'近くの国を日本語や英語で検索しよう。'),
   slot('purchasePlace','acquisition','picture-card','places','mall',true,'場所を表す語句を入力しよう。必要なら at / in なども含めよう。'),
   slot('giver','acquisition','picture-card','givers','mother',true,'人を表す語句を入力しよう。例：My grandmother'),
   slot('favoriteAspect','favorite','picture-card','favoriteAspect','color',true,'名詞を1語で入力しよう。'),
   slot('action','do-there','picture-card','actions','eat',false,'したいことを選ぼう。'),
   slot('target','do-there','my-words','targets','sushi',true,'何を？・どこを？を英語で入力しよう。例：koalas / the Eiffel Tower / a T-shirt')
  ];
  const fixedPictures={I:'person_001',like:'action5_002',want:'action5_004',go:'action5_016',bought:'action5_022',in:'position_002'};
  const w=(word,role)=>({word,role,cardRef:fixedPictures[word]||'',...(word==='bought'?{imageTone:'sepia'}:{})}),s=(slotId,role,editable=true)=>({slotId,role,editable});
  const sentence=(stepId,tokens)=>({id:stepId+'.main',tokens,punctuation:'.'});
  const step=(id,label,required,tokens)=>({id,label,required,sentences:[sentence(id,tokens)]});
  const steps=[
   step('belonging','持ち物',true,[w('This','subject'),w('is','verb'),w('my','object'),s('belonging','object')]),
   step('origin','生産国',true,[w("It's",'subject'),w('from','place'),s('originCountry','place')]),
   step('region','生産国が入っているエリア名',true,[s('originCountry','subject',false),w('is','verb'),w('in','place'),s('region','place')]),
   step('nearby','生産国はどの国の近くか',true,[w("It's",'subject'),w('close','adjective'),w('to','place'),s('nearbyCountry','place')]),
   {id:'acquisition',label:'どうやって手に入れたか',required:false,sentences:[],defaultVariantId:'self',variants:[
    {id:'self',label:'自分で買った',sentences:[sentence('acquisition',[w('I','subject','expr_i'),w('bought','verb'),w('it','object'),s('purchasePlace','place')])]},
    {id:'bought-for',label:'買ってもらった',sentences:[sentence('acquisition',[s('giver','subject'),w('bought','verb'),w('it','object'),s('purchasePlace','place')])]},
    {id:'gift',label:'もらった',sentences:[sentence('acquisition',[s('giver','subject'),w('gave','verb'),w('it','object'),w('to','object'),w('me','object')])]}
   ]},
   step('favorite','持ち物のどこが気に入っているか',false,[w('I','subject','expr_i'),w('like','verb'),w('its','object'),s('favoriteAspect','object')]),
   step('visit-origin','その国に行ってみたい',false,[w('I','subject','expr_i'),w('want','verb'),w('to','verb'),w('go','verb'),w('to','place'),s('originCountry','place',false)]),
   step('do-there','その国で～したい',false,[w('I','subject','expr_i'),w('want','verb'),w('to','verb'),s('action','verb'),s('target','object'),w('there','place')])
  ];
  return {schemaVersion:1,unitId:'nh6:5',book:'nh6',unit:5,title:'Where is it from?',steps,slots,choiceSets,contractions:{"it's":['It','is'],"don't":['do','not']}};
 }
 function unit6(catalog){
  // Reuse the dictionary's explicit plural forms, including mice, deer and wolves.
  // Real animals only; mythical creatures remain in the general Picture Card library.
  const animals=Array.from({length:39},(_,i)=>catalog.pluralCard('animal_'+String(i+1).padStart(3,'0'),{category:'動物'})).filter(Boolean);
  const habitats=[['nature_001','deserts'],['nature_002','forests'],['nature_003','rainforests'],['nature_004','lakes'],['nature_005','mountains'],['nature_006','rivers'],['nature_007','savannas'],['nature_008','sea'],['nature_009','beaches'],['nature_011','islands'],['nature_012','ocean'],['nature_013','mudflats'],['nature_014','wetlands'],['nature_016','ponds']].map(([id,form])=>catalog.card(id,{category:'生息場所',insertText:form,speechText:form})).filter(Boolean);
  const problems=['living_001','living_003','living_005','living_011','living_012','living_013','living_016','living_017','living_018','living_019'].map(id=>catalog.card(id,{category:Number(id.slice(-3))>=11?'問題 Plus':'問題'})).filter(Boolean);
  const actions=['living_002','living_004','living_006','living_007','living_008','living_009','living_010','living_020','living_021','living_022','living_023','living_024','living_025'].map(id=>catalog.card(id,{category:Number(id.slice(-3))>=20?'できること Plus':'できること'})).filter(Boolean);
  const features=['impression_010','impression_008','impression_009','personality_008','state_001','state_002'].map(id=>catalog.card(id,{category:'特徴'})).filter(Boolean);
  const questionVerbs=[catalog.card('action5_002',{id:'like',category:'質問する動詞'}),catalog.card('action6_052',{id:'know',category:'質問する動詞'})];
  const actionTargets=[['living_005','plastic'],['item_042','garbage'],['item_040','plastic bags'],['item_001','bags'],['item_028','boxes'],['clothes_000','clothes'],['living_026','glass bottles']].map(([id,word])=>catalog.card(id,{label:word,insertText:word,speechText:word,category:id==='living_026'?'何を？ Plus':'何を？'})).filter(Boolean);
  const choiceSets={animals,habitats,problems,actions,features,questionVerbs,actionTargets};
  const slot=(id,ownerStepId,choiceSetId,initial,allowMyWords,hint)=>({id,ownerStepId,inputType:'picture-card',choiceSetId,defaultValue:selection(choiceSets[choiceSetId].find(c=>c.id===initial)),allowMyWords,myWordsGroupId:id,hint});
  const slots=[
   slot('animal','save','animals','animal_011',true,'動物名を複数形で入力しよう。例：sea otters / turtles。ここで選んだ動物は、ほかの文にも共通して使います。'),
   slot('habitat','habitat','habitats','nature_003',true,'the の後に続く生息場所を入力しよう。例：forests / sea。冠詞 the は自動で付きます。'),
   slot('problem','problem','problems','living_001',true,'問題を表す名詞・語句を入力しよう。is に続くので、単数形や数えられない名詞を使います。例：water pollution'),
   slot('action','action','actions','living_002',true,'できることを動詞から入力しよう。例：support conservation groups。can の後なので動詞は原形です。'),
   slot('problem2','problem-too','problems','living_005',true,'もう1つの問題を表す、単数形や数えられない名詞を入力しよう。'),
   slot('action2','action-too','actions','living_006',true,'もう1つのできることを、動詞の原形から入力しよう。'),
   slot('feature','features','features','impression_010',true,'動物の特徴を表す言葉を入力しよう。例：cute / beautiful'),
   slot('questionVerb','question','questionVerbs','like',false,'like または know を選ぼう。')
  ];
  for(const [id,ownerStepId,parentId]of [['actionTarget','action','action'],['actionTarget2','action-too','action2']])slots.push({id,ownerStepId,inputType:'picture-card',choiceSetId:'actionTargets',defaultValue:null,optional:true,allowMyWords:true,myWordsGroupId:id,hint:'何を減らす・再使用する・リサイクルするかを入力しよう。例：bags / boxes / glass bottles。追加は任意です。',choiceIdsByParent:{slotId:parentId,ids:{living_008:['living_005','item_042','item_040'],living_009:['item_001','item_028','clothes_000'],living_010:['living_005','item_028','living_026']}}});
  const fixedPictures={I:'person_001',We:'person_005',They:'person_006',you:'person_002',save:'action6_016',live:'action6_002',like:'action5_002',in:'position_002'};
  const w=(word,role)=>({word,role,cardRef:fixedPictures[word]||''}),s=(slotId,role,editable=true)=>({slotId,role,editable});
  const step=(id,label,required,tokens,punctuation='.')=>({id,label,required,sentences:[{id:id+'.main',tokens,punctuation}]});
  const steps=[
   step('save','守りたい動物',true,[w("Let's",'subject'),w('save','verb'),w('the','object'),s('animal','object')]),
   step('habitat','どこに住んでいるか',true,[s('animal','subject',false),w('live','verb'),w('in','place'),w('the','place'),s('habitat','place')]),
   step('problem','大きな問題',true,[s('problem','subject'),w('is','verb'),w('a','adjective'),w('big','adjective'),w('problem','object')]),
   step('action','私たちにできること',true,[w('We','subject'),w('can','verb'),s('action','verb'),s('actionTarget','object')]),
   step('problem-too','もう1つの問題',false,[s('problem2','subject'),w('is','verb'),w('a','adjective'),w('big','adjective'),w('problem,','object'),w('too','adverb')]),
   step('action-too','もう1つのできること',false,[w('We','subject'),w('can','verb'),s('action2','verb'),s('actionTarget2','object')]),
   step('like','その動物が好き',false,[w('I','subject'),w('like','verb'),s('animal','object',false)]),
   step('features','動物の特徴',false,[w('They','subject'),w('are','verb'),s('feature','adjective')]),
   step('question','聞いている人への質問',false,[w('Do','neutral'),w('you','subject'),s('questionVerb','verb'),s('animal','object',false)],'?')
  ];
  return {schemaVersion:1,unitId:'nh6:6',book:'nh6',unit:6,title:'Save the animals.',steps,slots,choiceSets,contractions:{"let's":['Let','us']}};
 }
 function grade5unit7(catalog){
  const destinations=[
   ['hirosaki','弘前','Hirosaki'],['sapporo','札幌','Sapporo'],['sendai','仙台','Sendai'],
   ['nikko','日光','Nikko'],['tokyo','東京','Tokyo'],['kamakura','鎌倉','Kamakura'],
   ['nagano','長野','Nagano'],['kanazawa','金沢','Kanazawa'],['kyoto','京都','Kyoto'],
   ['nara','奈良','Nara'],['osaka','大阪','Osaka'],['hiroshima','広島','Hiroshima'],
   ['fukuoka','福岡','Fukuoka'],['kumamoto','熊本','Kumamoto'],['okinawa','沖縄','Okinawa']
  ].map(([id,ja,en])=>c(id,ja+' / '+en,en));
  const cards=(entries,category)=>entries.map(([ref,id,phrase])=>
   catalog.card(ref,{id,label:phrase,insertText:phrase,speechText:phrase,category})||c(id,phrase,phrase,category));
  const choiceSets={
   destinations,
   drink:cards([
    ['drink_003','green-tea','green tea'],['drink_004','juice','juice'],
    ['drink_006','milk','milk'],['drink_007','water','water']
   ],'飲み物'),
   eat:cards([
    ['food_022','ramen','ramen'],['food_025','sushi','sushi'],
    ['food_026','tempura','tempura'],['dessert_005','ice-cream','ice cream']
   ],'食べ物'),
   buy:cards([
    ['clothes_002','t-shirt','a T-shirt'],['item_034','doll','a doll'],
    ['dessert_007','chocolate','chocolate'],[null,'souvenirs','souvenirs']
   ],'買うもの'),
   see:cards([
    ['annual_event_004','cherry-blossoms','the cherry blossoms'],['annual_event_007','fireworks','fireworks'],
    ['town_014','castle','a castle'],['town_016','temple','a temple'],
    ['town_015','shrine','a shrine'],['nature_005','mount-fuji','Mount Fuji']
   ],'見たいもの'),
   enjoy:cards([
    ['annual_event_004','cherry-blossom-viewing','cherry blossom viewing'],
    ['annual_event_011','snow-festival','a snow festival'],['sport_018','skiing','skiing'],
    ['sport_016','swimming','swimming'],['activity_004','hiking','hiking'],['activity_005','shopping','shopping']
   ],'楽しみたいこと'),
   impressions:cards([
    ['impression_008','beautiful','beautiful'],['impression_018','fun','fun'],
    ['impression_013','exciting','exciting'],['impression_012','interesting','interesting'],
    ['impression_006','fantastic','fantastic'],['taste_006','delicious','delicious']
   ],'感想')
  };
  const verbs=['drink','eat','buy','see'];
  const hints={
   drink:'飲みたいものを英語で入力しよう。例：orange juice',
   eat:'食べたいものを英語で入力しよう。例：okonomiyaki',
   buy:'買いたいものを英語で入力しよう。例：a postcard',
   see:'見たいものを英語で入力しよう。例：the sea'
  };
  const pictures={I:'person_001',want:'action5_004',go:'action5_016',drink:'action5_020',eat:'action5_021',
   buy:'action5_022',see:'action5_018',enjoy:'action6_011'};
  const w=(word,role)=>({word,role,cardRef:pictures[word]||''});
  const s=(slotId,role)=>({slotId,role,editable:true});
  const sentence=(stepId,tokens)=>({id:stepId+'.main',tokens,punctuation:'.'});
  const want=[w('I','subject'),w('want','verb'),w('to','verb')];
  const slot=(id,ownerStepId,choiceSetId,hint,inputType='picture-card')=>({id,ownerStepId,inputType,choiceSetId,
   defaultValue:selection(choiceSets[choiceSetId][0]),allowMyWords:true,myWordsGroupId:choiceSetId,hint});
  const activity=(id,label,defaultVariantId,connector=[])=>({id,label,required:true,sentences:[],defaultVariantId,
   variants:verbs.map(verb=>({id:verb,label:verb,sentences:[
    sentence(id,[...connector,...want,w(verb,'verb'),s(id+'-'+verb,'object')])
   ]}))});
  const slots=[
   slot('destination','destination','destinations','場所の名前を英語で入力しよう。例：Hirosaki / Mt. Aso','list'),
   ...['activity','another-activity'].flatMap(id=>verbs.map(verb=>slot(id+'-'+verb,id,verb,hints[verb]))),
   slot('enjoy-target','enjoy','enjoy','楽しみたい行事や活動を入力しよう。例：a festival / dancing'),
   slot('impression-word','impression','impressions','場所や体験の感想を入力しよう。例：very beautiful')
  ];
  const steps=[
   {id:'destination',label:'行きたい場所',required:true,sentences:[
    sentence('destination',[...want,w('go','verb'),w('to','place'),s('destination','place')])]},
   activity('activity','そこでしてみたいこと','see'),
   activity('another-activity','もう一つしたいこと','eat',[w('And','neutral')]),
   {id:'enjoy',label:'楽しみたいこと',required:false,sentences:[
    {...sentence('enjoy',[...want,w('enjoy','verb'),s('enjoy-target','object')]),insertBefore:'impression.main'}]},
   {id:'impression',label:'感想',required:true,sentences:[
    sentence('impression',[w("It's",'subject'),s('impression-word','adjective')])]}
  ];
  return {schemaVersion:1,unitId:'nh5:7',book:'nh5',unit:7,title:'Welcome to Japan!',steps,slots,choiceSets,
   contractions:{"it's":['It','is']}};
 }
 // Map drafts from the original two-line "したこと" editor to the new sentence steps.
 function migrateGrade6unit7(saved,choiceSets){
  if(!Object.hasOwn(saved.slotValues||{},'experience'))return saved;

  const {experience,experience2,favorite,...slotValues}=saved.slotValues;
  const {experiences,...stepVariants}=saved.stepVariants||{};
  const {favorite:addFavorite,closing,...optionalEnabled}=saved.optionalEnabled||{};
  const myWords={...saved.myWords},drafts={...saved.drafts},ui={...saved.ui};
  const migrated={...saved,slotValues,stepVariants,optionalEnabled,myWords,drafts,ui,sentenceOrder:[]};
  const freeSentences=[];

  const fullSentence=value=>/[.!?]$/.test(value)?value:value+'.';
  const text=value=>typeof value==='string'?value.trim():'';
  const split=(value,isFavorite)=>{
   const phrase=text(value).replace(/[.!?]$/,'');
   if(!phrase)return null;
   if(isFavorite)return {group:'enjoyed',phrase};
   const place=phrase.match(/^went to (.+)$/i);
   if(place)return {group:'destination',phrase:place[1]};
   const action=phrase.match(/^(saw|ate|had|made|played|enjoyed|watched) (.+)$/i);
   return action?{group:action[1].toLowerCase(),phrase:action[2]}:null;
  };
  function word(group,phrase){
   const list=myWords[group]=myWords[group]||[];
   const known=list.find(item=>item.text===phrase);
   if(known)return {kind:'custom',id:known.id};
   const id='legacy-'+list.length;
   list.push({id,text:phrase});
   return {kind:'custom',id};
  }
  function move(selection,isFavorite=false){
   const value=text(selection?.insertText);
   if(!value)return null;
   const parts=split(value,isFavorite);
   const group=parts?.group;
   let stepId,slotId;
   if(group==='destination'&&!slotValues.destination){
    stepId='place';slotId='destination';
   }else if(group&&group!=='destination'){
    stepId=isFavorite||stepVariants.activity?'another-activity':'activity';
    if(!stepVariants[stepId]){
     slotId=stepId+'-'+group;
     stepVariants[stepId]=group;
     if(stepId==='another-activity')optionalEnabled[stepId]=true;
    }
   }
   if(!slotId){
    freeSentences.push(fullSentence((isFavorite?'I enjoyed ':'We ')+value));
    return {stepId:'free',slotId:'free-sentence'};
   }
   const choices=choiceSets[group==='destination'?'destinations':group];
   const choice=choices.find(item=>item.insertText===parts.phrase);
   slotValues[slotId]=choice?{kind:'choice',id:choice.id}:word(group,parts.phrase);
   return {stepId,slotId};
  }

  const first=move(experience),second=experiences==='two'?move(experience2):null;
  const extra=addFavorite?move(favorite,true):null;
  // Leave newly required details for the student to fill if the earlier draft had no match.
  if(!slotValues.destination)slotValues.destination=null;
  if(!stepVariants.activity)slotValues['activity-saw']=null;
  if(freeSentences.length){
   const combined=freeSentences.join(' ');
   for(const line of freeSentences)if([...line].length<=200)word('free-sentence',line);
   const firstValid=freeSentences.find(line=>[...line].length<=200);
   if(firstValid){
    slotValues['free-sentence']=word('free-sentence',[...combined].length<=200?combined:firstValid);
    optionalEnabled.free=true;
   }
  }

  for(const [legacyId,isFavorite] of [['experience',false],['experience2',false],['favorite',true]]){
   const knownWords=Array.isArray(saved.myWords?.[legacyId])?saved.myWords[legacyId]:[];
   for(const {text:value} of knownWords.filter(item=>item&&typeof item.text==='string')){
    const parts=split(value,isFavorite);
    if(parts)word(parts.group,parts.phrase);
    else if(text(value)&&[...fullSentence('We '+text(value))].length<=200)word('free-sentence',fullSentence('We '+text(value)));
   }
  }

  if(ui.stepId==='experiences')Object.assign(ui,(ui.slotId==='experience2'?second:first)||{stepId:'activity'});
  if(ui.stepId==='favorite')Object.assign(ui,extra||{stepId:'another-activity'});
  if(ui.stepId==='closing')ui.stepId='summary';
  return migrated;
 }
 function grade6unit7(catalog){
  const cards=(entries,category)=>entries.map(([ref,id,phrase])=>
   catalog.card(ref,{id,label:phrase,insertText:phrase,speechText:phrase,category})||c(id,phrase,phrase,category));
  const pastVerbPictures={
   went:'action5_016',saw:'action5_018',ate:'action5_021',had:'action5_015',
   made:'action6_003',played:'action5_005',enjoyed:'action6_011',watched:'action6_006'
  };
  const memories=cards([
   ['school_event_002','school-trip','our school trip'],
   ['school_event_001','field-trip','our field trip'],
   ['school_event_008','sports-day','our sports day'],
   ['school_event_006','music-festival','our music festival'],
   ['school_event_005','drama-festival','our drama festival'],
   ['school_event_003','chorus-contest','our chorus contest'],
   ['school_event_007','school-festival','our school festival'],
   ['school_event_016','nature-camp','our outdoor activities']
  ],'学校行事');
  const destinations=cards([
   [pastVerbPictures.went,'went-kyoto','Kyoto'],
   [pastVerbPictures.went,'went-nara','Nara'],
   ['town_004','went-museum','a museum'],
   ['town_018','went-aquarium','an aquarium'],
   ['town_020','went-zoo','the zoo'],
   ['nature_005','went-mountains','the mountains'],
   ['nature_009','went-beach','the beach']
  ],'行った場所');
  const impressions=cards([
   ['impression_006','fantastic','fantastic'],
   ['impression_018','fun','fun'],
   ['impression_013','exciting','exciting'],
   ['impression_012','interesting','interesting'],
   ['impression_007','wonderful','wonderful'],
   ['impression_002','great','great'],
   ['impression_019','special','special']
  ],'感想');
  const weather=cards([
   ['weather_001','sunny','sunny'],
   ['weather_002','cloudy','cloudy'],
   ['weather_003','windy','windy'],
   ['weather_004','rainy','rainy'],
   ['weather_005','snowy','snowy'],
   ['weather_006','cold','cold'],
   ['weather_007','warm','warm'],
   ['weather_008','hot','hot'],
   ['weather_009','humid','humid']
  ],'天気');
  const choiceSets={
   memories,destinations,impressions,weather,free:[],
   saw:cards([
    ['town_016','saw-temples','many temples'],
    ['animal_040','saw-dinosaurs','dinosaurs'],
    ['sea_animal_004','saw-turtles','sea turtles'],
    ['town_014','saw-castle','a castle']
   ],'見たもの'),
   ate:cards([
    ['food_003','ate-curry','curry and rice'],
    ['food_013','ate-fried-chicken','fried chicken'],
    ['food_022','ate-ramen','ramen'],
    ['food_025','ate-sushi','sushi']
   ],'食べたもの'),
   had:cards([
    ['meal_002','had-lunch','lunch together'],
    ['meal_003','had-dinner','dinner together'],
    ['meal_005','had-snack','a snack']
   ],'食事や体験'),
   made:cards([
    ['food_003','made-curry','curry and rice'],
    ['food_002','made-rice-balls','rice balls'],
    ['food_007','made-sandwiches','sandwiches'],
    ['activity_007','made-picture','a picture']
   ],'作ったもの'),
   played:cards([
    ['sport_006','played-soccer','soccer'],
    ['activity_022','played-dodgeball','dodgeball'],
    ['activity_016','played-tag','tag'],
    ['instrument_004','played-piano','the piano']
   ],'した遊び・スポーツ・演奏'),
   enjoyed:cards([
    ['town_025','bus-ride','the bus ride'],
    ['sport_006','playing-soccer','playing soccer'],
    ['activity_022','playing-dodgeball','playing dodgeball'],
    ['school_event_003','singing','singing with my friends'],
    ['activity_002','dancing','dancing'],
    ['activity_001','camping','camping'],
    ['activity_004','hiking','hiking']
   ],'楽しんだこと'),
   watched:cards([
    ['activity_013','watched-movie','a movie'],
    ['school_event_005','watched-play','a play'],
    ['annual_event_007','watched-fireworks','fireworks'],
    ['item_017','watched-tv','TV']
   ],'見たもの')
  };
  const verbs=['saw','ate','had','made','played','enjoyed','watched'];
  const hints={
   saw:'見たものを入力しよう。例：a rainbow',
   ate:'食べたものを入力しよう。例：ice cream',
   had:'食事や体験を入力しよう。例：a picnic',
   made:'作ったものを入力しよう。例：a video',
   played:'遊びやスポーツ、楽器を入力しよう。例：basketball',
   enjoyed:'楽しんだことを名詞や -ing の形で入力しよう。例：talking with my friends',
   watched:'見たものを入力しよう。例：a soccer game'
  };
  const impressionHint='感想を表す英語を入力しよう。例：fun / very exciting';
  const slot=(id,ownerStepId,choiceSetId,hint,group=id)=>({id,ownerStepId,inputType:'picture-card',choiceSetId,
   defaultValue:selection(choiceSets[choiceSetId][0]),allowMyWords:true,myWordsGroupId:group,hint});
  const slots=[
   slot('memory','memory','memories','学校行事などを英語で入力しよう。例：our school trip / our sports day'),
   {...slot('destination','place','destinations','場所の名前を英語で入力しよう。例：Kyoto / the science museum'),
    optional:true,placeholderLabel:'どこ？'},
   ...verbs.map(verb=>({...slot('activity-'+verb,'activity',verb,hints[verb],verb),optional:true})),
   ...verbs.map(verb=>slot('another-activity-'+verb,'another-activity',verb,hints[verb],verb)),
   slot('impression','impression','impressions',impressionHint),
   {...slot('impression2','another-impression','impressions',impressionHint,'impression'),defaultValue:selection(impressions[1])},
   slot('weather','weather','weather','天気を表す英語を入力しよう。例：sunny / very cold'),
   {id:'free-sentence',ownerStepId:'free',inputType:'free-sentence',choiceSetId:'free',defaultValue:null,optional:true,
    allowMyWords:true,myWordsGroupId:'free-sentence',placeholderLabel:'英語の文を入れる',
    hint:'伝えたいことを英語の文で入力しよう。例：I took many pictures.'}
  ];
  const pictures={memory:'school_event_012',We:'person_005'};
  const w=(word,role)=>{
   const presentPicture=pastVerbPictures[word];
   return {word,role,cardRef:presentPicture||pictures[word]||'',...(presentPicture?{imageTone:'sepia'}:{})};
  };
  const s=(slotId,role)=>({slotId,role,editable:true});
  const sentence=(stepId,tokens)=>({id:stepId+'.main',tokens,punctuation:'.'});
  const step=(id,label,required,tokens)=>({id,label,required,sentences:[sentence(id,tokens)]});
  const activity=(id,label,required,defaultVariantId)=>({id,label,required,sentences:[],defaultVariantId,
   variants:verbs.map(verb=>({id:verb,label:verb,sentences:[
    {...sentence(id,[w('We','subject'),w(verb,'verb'),s(id+'-'+verb,'object')]),omitIfIncomplete:true}
   ]}))});
  const steps=[
   step('memory','いちばんの思い出',true,[w('My','subject'),w('best','adjective'),w('memory','subject'),w('is','verb'),s('memory','object')]),
   {id:'place',label:'行った場所',required:true,sentences:[
    {...sentence('place',[w('We','subject'),w('went','verb'),w('to','place'),s('destination','place')]),omitIfIncomplete:true}
   ]},
   activity('activity','したこと',true,'saw'),
   step('impression','感想',true,[w('It','subject'),w('was','verb'),s('impression','adjective')]),
   activity('another-activity','もう一つしたこと',false,'ate'),
   step('another-impression','もう一つの感想',false,[w('It','subject'),w('was','verb'),s('impression2','adjective')]),
   step('weather','天気',false,[w('The','subject'),w('weather','subject'),w('was','verb'),s('weather','adjective')]),
   {id:'free',label:'自由に文を書く',required:false,sentences:[
    {...sentence('free',[s('free-sentence','neutral')]),punctuation:'',finishFreeSentence:true}
   ]}
  ];
  return {schemaVersion:1,unitId:'nh6:7',book:'nh6',unit:7,title:'My Best Memory',steps,slots,choiceSets,contractions:{},
   migrateSaved:saved=>migrateGrade6unit7(saved,choiceSets)};
 }
 const registry=[
  {book:'nh5',unit:5,title:"Let's go to the zoo.",factory:grade5unit5},
  {book:'nh5',unit:7,title:'Welcome to Japan!',factory:grade5unit7},
  {book:'nh6',unit:5,title:'Where is it from?',factory:unit5},
  {book:'nh6',unit:6,title:'Save the animals.',factory:unit6},
  {book:'nh6',unit:7,title:'My Best Memory',factory:grade6unit7}
 ];
 return {get(book,unit,catalog){return registry.find(r=>r.book===book&&String(r.unit)===String(unit))?.factory(catalog)||null;},list(){return registry.map(({book,unit,title})=>({book,unit,title}));}};
})();
