// Grade 5 speaking practice. Each slot owns its display choices and its grammatical role.
window.GradeFiveTalk=function(unit){
 const slots={},lessons=[],values={};
 const list=s=>typeof s==='string'?s.split('|'):s;
 function slot(id,label,role,words){
  const options=list(words);
  slots[id]={label,role,options};values[id]=options[0];
 }
 function add(title,keys,question,answer,extra){
  lessons.push({title,keys:keys.split(' '),rows:[question,answer,extra].filter(Boolean)});
 }
 const words=k=>DEKIRU_DATA.cards.filter(c=>c.category===k&&c.displayGroup==='standard').map(c=>c.english);
 const people='Akina|Haru|Sora|Ken|Mei|Riku|Yui|Daniel';
 const sport='dodgeball|soccer|basketball|baseball|tennis|volleyball|badminton|table tennis|rugby';
 const things='the piano|the guitar|the violin|the recorder|the harmonica|the triangle|the drum|the xylophone';
 const actions='swim fast|sing well|run fast|dance well|cook well|jump high|play badminton|play the piano';
 const traits='kind|active|brave|friendly|funny|shy|smart|strong|gentle';
 const yes='Yes|No';
 const foods='a hamburger|a sandwich|a rice ball|an omelet|a hot dog|pizza|curry and rice|sushi|spaghetti|fried noodles|a pancake|a steak';
 const drinks='juice|milk|tea|green tea|water|cola|soda';
 const town='park|library|zoo|museum|restaurant|station|hospital|post office|bookstore|supermarket|school|aquarium';
 const role=(id,label,options)=>slot(id,label,'object',options);
 const verb=(id,label,options)=>slot(id,label,'verb',options);
 const adj=(id,label,options)=>slot(id,label,'adjective',options);
 const person=(id,label,options)=>slot(id,label,'subject',options);
 const place=(id,label,options)=>slot(id,label,'place',options);
 if(unit===1){
  person('name','名前',people);
  role('subject','教科','P.E.|math|English|Japanese|science|music|social studies|arts and crafts|home economics|calligraphy');
  role('sport','スポーツ',sport+'|swimming|skiing|judo|karate');
  role('food','食べ物','pizza|sushi|rice|bread|ramen|curry and rice|fried chicken|hamburgers|sandwiches|pancakes|spaghetti');
  role('animal','動物','dogs|cats|rabbits|pandas|lions|tigers|elephants|monkeys|bears|giraffes|horses|koalas');
  role('like','好きなもの','math|P.E.|soccer|sushi|dogs|cats|English|music|pizza|tennis');
  slot('yn','答え','neutral',yes);
  add('名前をたずねる','name','What is your name?',"I'm $name.");
  add('名前のつづり','name','How do you spell your name?','$spell.','$name.');
  for(const [key,label] of [['subject','教科'],['sport','スポーツ'],['food','食べ物'],['animal','動物']])
   add('好きな'+label,key,'What '+key+' do you like?','I like $'+key+'.');
  add('好きかどうか','like yn','Do you like $like?','$likeReply.');
  add('苦手なもの','like',"What don't you like?","I don't like $like.");
 }
 if(unit===2){
  slot('month','月','time',words('months').filter(x=>x!=='months'));
  slot('day','日','time',words('dates').filter(x=>/^\d/.test(x)));
  values.month='May';values.day='5th';
  role('gift','プレゼント','shoes|a bag|a bike|a watch|a camera|a book|a ball|a racket|a cap|a comic book|a doll|a tablet|an umbrella|gloves|socks');
  adj('quality','状態・色','new|blue|red|green|yellow|black|white|pink');
  add('誕生日','month day','When is your birthday?','My birthday is $month $day.');
  add('誕生日に欲しいもの','gift quality','What do you want for your birthday?','I want $giftWithQuality.');
  add('欲しいもの','gift','What do you want?','I want $gift.');
  role('present','中身','a bike|a watch|a camera|a book|a ball|a doll|an umbrella');
  add('プレゼントの中身','present','What is it?', "It's $present.");
 }
 if(unit===3){
  role('sport','スポーツ',sport);role('instrument','楽器',things);
  slot('yn','答え','neutral',yes);verb('action','動作',actions);
  slot('ability','できる・できない','verb',"can|can't");
  add('スポーツができるか','sport yn','Can you play $sport?','$canReply.');
  add('楽器を演奏できるか','instrument yn','Can you play $instrument?','$canReply.');
  add('できること・できないこと','action ability','Can you $action?','I $ability $action.');
  add('相手に伝える','action','I can $action.','How about you?','I can $action, too.');
  person('sea','海の生き物','dolphin|penguin|whale|sea turtle|shark|sea otter');
  add('海の生き物になって答える','sea','Who are you?',"I'm a $sea.",'I can swim.');
 }
 if(unit===4){
  person('friend','名前','Deepa|Akina|Ken|Daniel|Mei|Riku');
  person('pronoun','だれが','she|he');
  role('relation','関係','friend|sister|brother|mother|father|grandmother|grandfather|cousin|aunt|uncle');
  verb('skill','できること','play badminton well|play the piano|play soccer|swim fast|run fast|sing well|dance well|cook well');
  adj('trait','性格',traits);adj('second','もう一つの性格','active|kind|friendly|smart|brave|gentle|strong|funny');
  add('身近な人を紹介する','friend relation','Who is this?','This is $friend.','$person is my $relation.');
  add('できること','pronoun skill','What can $pronoun do?','$pronoun can $skill.');
  add('性格を伝える','pronoun trait','What is $pronoun like?','$pronoun is $trait.');
  add('性格を二つ伝える','pronoun trait second','What is $pronoun like?','$pronoun is $trait and $second.');
 }
 if(unit===5){
  place('town','目的地',town);place('side','方向','right|left');place('view','見える側','right|left');
  role('distance','進む距離','one block|two blocks|three blocks|four blocks|five blocks');
  role('animal','動物','monkey|bear|rabbit|tiger|lion|panda|elephant|penguin');
  place('position','位置','under the tree|in the pool|on the rock|by the rock|by the tree|under the bridge|in the river');
  place('facility','施設','restaurant|park|library|zoo|museum|bookstore|aquarium|shopping mall|stadium');
  adj('quality','様子','nice|big|new|famous|popular|beautiful');
  add('道を案内する','town distance side','Where is the $town?','Go straight for $distance.','Turn $side.');
  add('左右どちらに見えるか','town view','Where is the $town?','You can see it on your $view.');
  add('動物のいる場所','animal position','Where is the $animal?', "It's $position.");
  add('町にある施設','facility quality','What do you have in your town?','We have a $quality $facility.');
 }
 if(unit===6){
  role('meal','料理',foods);role('drink','飲み物',drinks);
  role('dessert','デザート','ice cream|a donut|a parfait|cake|pudding|a cookie|a crepe|chocolate');
  role('price','値段','940|100|150|200|250|300|350|400|450|500|580|600|650|700|750|800|850|900|950|980|1000');
  role('change','おつり','20|10|30|40|50|60|70|80|90|100|150|200|300|500');
  adj('taste','味・様子','delicious|sweet|salty|sour|spicy|bitter|hot|cold');
  add('料理と飲み物を注文する','meal drink','What would you like?', "I'd like $meal and $drink.");
  add('デザートを注文する','dessert','What would you like?', "I'd like $dessert.");
  add('値段をたずねる','price','How much is it?', "It's $price yen.");
  add('おつりを渡す','change','Your change is $change yen.','Thank you.');
  add('味を伝える','taste','How is it?', "It's $taste.");
 }
 if(unit===8){
  person('hero','憧れの人','Yamanaka Shinya|my mother|my father|my sister|my brother|my teacher|my friend');
  person('pronoun','だれが','he|she');
  role('job','職業','scientist|teacher|doctor|nurse|artist|singer|astronaut|baseball player|soccer player|pilot|vet|farmer|baker|writer|actor|musician|programmer|police officer');
  adj('fame','紹介の仕方','famous|great|なし');
  verb('skill','得意なこと','running marathons|singing|dancing|cooking|swimming|playing the piano|playing soccer|drawing|reading|fishing|skateboarding');
  adj('trait','感想・性格','amazing|wonderful|great|cool|fantastic|'+traits);
  verb('action','できること','speak English well|play the piano|sing well|run fast|swim fast|play baseball|cook well');
  slot('yn','答え','neutral',yes);
  add('憧れの人','hero','Who is your hero?','My hero is $hero.');
  add('職業を紹介する','pronoun job fame','What does $pronoun do?','$pronoun is $jobPhrase.');
  add('得意なこと','pronoun skill','What is $pronoun good at?','$pronoun is good at $skill.');
  add('人柄や感想','pronoun trait','What is $pronoun like?','$pronoun is $trait.');
  add('できるかたずねる','pronoun action yn','Can $pronoun $action?','$heroReply.');
 }

 const dict=new Map();
 for(const c of DEKIRU_DATA.cards)if(c.displayGroup!=="category"&&!dict.has(c.english))dict.set(c.english,c);
 const icons={What:'❓',Where:'📍',How:'❔',Who:'👤',When:'📅',Yes:'○',No:'×',can:'○',"can't":'×',"don't":'×',well:'☆',hero:'⭐',name:'名',teacher:'🏫',school:'🏫',pool:'🏊',friend:'🤝',change:'¥',spell:'ABC',thank:'♡',too:'＋',and:'＋',turn:'↪',one:'1',two:'2',three:'3',four:'4',five:'5',like:'♡',your:'☞',my:'☜',high:'↑',marathons:'🏃',skill:'☆'};
 const aliases={blocks:'block',swimming:'swim',cooking:'cook',singing:'sing',playing:'play',marathons:'marathon',friend:'friends',dogs:'dog',cats:'cat',pandas:'panda',rabbits:'rabbit',tigers:'tiger',elephants:'elephant',monkeys:'monkey',lions:'lion',bears:'bear',horses:'horse',giraffes:'giraffe',koalas:'koala',pancakes:'pancake',hamburgers:'hamburger',sandwiches:'sandwich', "I'm":'I',"I'd":'I'};
 function lookup(w){return dict.get(aliases[w]||w)||dict.get(w.toLowerCase())}
 function image(w){
  if(w==='What')return '../grade34/assets/cards/lets_try/what.png';
  if(['a','an','the','is','do','Do','does','like?','for','it','and','at','of','about','your','my','to','good at','What','What is'].includes(w))return '';
  const c=lookup(w);return c?.image?CardSet.source(c):'';
 }
 function symbol(w){return icons[w]||icons[w.toLowerCase()]||(/^\d/.test(w)?'¥':/^[A-Z]/.test(w)&&!['I','It','This','We','You','He','She','My','Your','Do','Can'].includes(w)?'👤':'•')}
 function preview(w){
  const parts=w.split(' ');
  return image(w)||image(parts.slice(1).join(' '))||image(parts.at(-1))||image(parts[0]);
 }
 function options(k){
  if(k==='day')return slots.day.options.slice(0,[31,29,31,30,31,30,31,31,30,31,30,31][slots.month.options.indexOf(values.month)]);
  if(k==='second')return slots.second.options.filter(w=>w!==values.trait);
  return slots[k].options;
 }
 const gender=w=>/^(mother|grandmother|sister|aunt|Deepa|Akina|Mei)$/.test(w)?'she':'he';
 function pick(k,w){
  values[k]=w;
  if(k==='month'&&!options('day').includes(values.day))values.day=options('day').at(-1);
  if(k==='trait'&&slots.second&&values.second===w)values.second=options('second')[0];
  if(k==='friend'){values.pronoun=gender(w);values.relation='friend'}
  if(k==='relation')values.pronoun=gender(/friend|cousin/.test(w)?values.friend:w);
  if(k==='hero')values.pronoun=gender(w.split(' ').at(-1));
 }
 function make(w,key='',role){
  const lower=w.toLowerCase().replace(/,$/,'');
  const part=role||(/^(i|he|she|you|we|this|it|i'm|it's|i'd)$/.test(lower)?'subject':
    /^(can't|don't|no)$/.test(lower)?'negative':/^(want|turn|go|like|see|play|have|spell|can|swim|speak|run|sing|dance|jump|cook|playing|running)$/.test(lower)?'verb':
    /^(well|fast|good|high)$/.test(lower)?'adjective':/^(a|an|the|and|too|for|is|does|do|at|what|how|when|where|who|your|my|would|yes|about|much|thank)$/.test(lower)?'neutral':
    key?slots[key].role:'object');
  const clean=w.replace(/,$/,'');
  return {word:w,role:part,selectionKey:key,image:image(clean),symbol:symbol(clean),speech:/^\d+(st|nd|rd|th)$/.test(w)?lookup(w)?.speech:w};
 }
 function expand(x){
  if(x.endsWith(',')){const parts=expand(x.slice(0,-1));parts.at(-1).word+=',';parts.at(-1).speech+=',';return parts}
  if(!x.startsWith('$'))return [make(x)];
  const k=x.slice(1),v=values;
  const phrase=(s,key)=>s.split(' ').map(w=>make(w,key));
  switch(k){
   case 'spell':return [...v.name.toUpperCase()].map((w,i)=>({word:w,role:'object',selectionKey:'name',image:'../grade34/assets/cards/lets_try/alphabet/upper-'+w+'.png',speech:i===v.name.length-1?w:w+','}));
   case 'person':return [make(gender(/friend|cousin/.test(v.relation)?v.friend:v.relation),'relation')];
   case 'likeReply':case 'canReply':case 'heroReply':{
    const ok=v.yn==='Yes',who=k==='heroReply'?v.pronoun:'I';
    return [make(v.yn+',','yn'),make(who,k==='heroReply'?'pronoun':''),make(k==='likeReply'?(ok?'do':"don't"):(ok?'can':"can't"),'yn')];
   }
   case 'giftWithQuality':return [...(/^(a|an) /.test(v.gift)?[make('a','gift')]:[]),make(v.quality,'quality'),make(v.gift.replace(/^(a|an) /,''),'gift')];
   case 'jobPhrase':return [make(v.fame==='なし'&&/^[aeiou]/i.test(v.job)?'an':'a','job'),...(v.fame==='なし'?[]:[make(v.fame,'fame')]),make(v.job,'job')];
  }
  const w=v[k];
  if(k==='skill'&&unit===8&&w.includes(' '))return phrase(w,k);
  if(k==='action'||k==='position'||k==='distance'||k==='skill'&&unit===4)return phrase(w,k);
  if(k==='instrument'||/^(a|an) /.test(w))return [make(w.split(' ')[0],k),make(w.slice(w.indexOf(' ')+1),k)];
  if(k==='hero'&&w.startsWith('my '))return phrase(w,k);
  return [make(w,k)];
 }
 function lines(i){
  return lessons[i].rows.map(row=>{
   const tokens=row.slice(0,-1).split(' ').flatMap(expand);
   const first=tokens[0];first.word=first.word[0].toUpperCase()+first.word.slice(1);if(!row.startsWith('$spell'))first.speech=first.word;
   if(tokens.at(-1).word==='P.E.'&&row.endsWith('.')){tokens.at(-1).word='P.E';tokens.at(-1).speech='P E'}
   return tokens;
  });
 }
 return {slots,lessons,values,options,pick,preview,symbol,lines,voice:w=>lookup(w)?.speech||w};
};
