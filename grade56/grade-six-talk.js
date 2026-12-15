// Country, region, sight, dish and destination are linked practice examples.
window.GradeSixPlaces=[
 ['Japan','日本','Asia','Mount Fuji','sushi','Kyoto'],
 ['Australia','オーストラリア','Oceania','koalas','meat pies','Sydney'],
 ['Italy','イタリア','Europe','the Colosseum','pizza','Rome'],
 ['France','フランス','Europe','the Eiffel Tower','crepes','Paris'],
 ['Canada','カナダ','North America','Niagara Falls','pancakes','Toronto'],
 ['Brazil','ブラジル','South America','the Amazon River','feijoada','Rio de Janeiro'],
 ['Egypt','エジプト','Africa','the pyramids','koshari','Cairo'],
 ['China','中国','Asia','the Great Wall','dumplings','Beijing'],
 ['India','インド','Asia','the Taj Mahal','curry','Mumbai'],
 ['Spain','スペイン','Europe','the Sagrada Familia','paella','Barcelona'],
 ['Ghana','ガーナ','Africa','elephants','jollof rice','Accra'],
 ['Peru','ペルー','South America','Machu Picchu','ceviche','Lima']
];
window.GradeSixPast={went:'go',saw:'see',ate:'eat',had:'have',made:'make',enjoyed:'enjoy',played:'play',watched:'watch'};
window.GradeSixTalk=function(unit){
 const slots={},values={},lessons=[],countries=GradeSixPlaces;
 function slot(k,label,role,words){
  const options=Array.isArray(words)?words:words.split('|');
  slots[k]={label,role,options};values[k]=options[0];
 }
 const obj=(k,l,w)=>slot(k,l,'object',w),place=(k,l,w)=>slot(k,l,'place',w),act=(k,l,w)=>slot(k,l,'verb',w);
 function add(title,keys,...rows){lessons.push({title,keys:keys.split(' '),rows})}
 const sports='soccer|baseball|basketball|badminton|tennis|volleyball|dodgeball|table tennis|rugby';
 const skills='swimming|dancing|drawing|cooking|singing|reading|running|playing soccer|playing the piano|skateboarding';
 const foods='sushi|pizza|ramen|curry and rice|fried chicken|spaghetti|ice cream|a hamburger|a sandwich|a rice ball';
 const animals=[
 ['sea turtles','the ocean','plastic waste','pick up trash'],['polar bears','the Arctic','global warming','save energy'],
 ['tigers','forests','forest loss','plant trees'],['dolphins','the ocean','water pollution','clean beaches'],
 ['pandas','bamboo forests','forest loss','protect forests'],['elephants','savannas','poaching','support conservation groups'],
 ['whales','the ocean','plastic waste','use eco-friendly bags'],['orangutans','rainforests','forest loss','plant trees']
 ];
 const times=Array.from({length:12},(_,i)=>String((i+5)%12+1));
 if([1,4,5].includes(unit))place('country','国',countries.map(r=>r[0]));
 if([3,7].includes(unit)){
  slot('feeling','感想','adjective','great|fun|exciting|interesting|wonderful|fantastic|amazing|nice|good');
  place('town','場所','the park|the zoo|the aquarium|the museum|the library|the beach|the stadium|the shopping mall|Kyoto|Nara|Tokyo');
  obj('meal','食べたもの',foods);
  obj('sport','スポーツ',sports);
 }
 if(unit===1){
  obj('sport','スポーツ',sports+'|swimming|skiing');obj('color','色','blue|red|yellow|green|purple|pink|black|white|orange');
  obj('food','食べ物','sushi|ramen|pizza|rice|bread|fried chicken|hamburgers|pancakes');
  obj('treasure','宝物','my watch|my bag|my ball|my book|my camera|my racket|my doll|my guitar|my bike');
  slot('giver','くれた人','subject','mother|father|sister|brother|friend|grandmother|grandfather|teacher');
  act('skill','得意なこと',skills);
  add('出身地','country','Where are you from?', "I'm from $country.");
  for(const k of ['sport','color','food'])add('好きな'+slots[k].label,k,'What '+k+' do you like?','I like $'+k+'.');
  add('宝物とくれた人','treasure giver','What is your treasure?','My treasure is $treasure.',"It's from my $giver.");
  add('得意なこと','skill','What are you good at?', "I'm good at $skill.");
 }
 if(unit===2){
  act('daily','一日の生活','get up|have breakfast|go to school|have lunch|go home|have dinner|take a bath|go to bed|watch TV|walk my dog|do my homework|brush my teeth|clean my room|study English');
  slot('hour','時','time',times);slot('minute','分','time',["o'clock",'fifteen','thirty','forty-five']);
  slot('often','頻度','time','usually|always|sometimes|never');
  act('weekend','週末の活動','play soccer|walk my dog|watch TV|clean my room|wash the dishes|study English|play with my friends');
  add('生活の時刻','daily hour minute','What time do you $question?','I $daily at $hour $minute.');
  add('ふだんの時刻','daily hour minute','What time do you usually $question?','I usually $daily at $hour $minute.');
  add('週末の過ごし方','weekend often','What do you do on weekends?','I $often $weekend.');
  add('どれくらいするか','weekend often','How often do you $weekQuestion?','I $often $weekend.');
 }
 if(unit===3){
  slot('weather','天気','adjective','sunny|cloudy|rainy|snowy|windy|hot|cold');
  act('fun','楽しんだこと','fishing|camping|shopping|hiking|swimming|dancing|reading|playing soccer');
  add('週末の感想','feeling','How was your weekend?','It was $feeling.');
  add('行った場所','town','Where did you go?','I went to $town.');
  add('楽しんだこと','fun','What did you do?','I enjoyed $fun.');
  add('食べたもの','meal','What did you eat?','I ate $meal.');
  add('したスポーツ','sport','What did you play?','I played $sport.');
  add('週末の天気','weather','How was the weather?','It was $weather.');
 }
 if(unit===4){
  slot('feeling','感想','adjective','beautiful|amazing|wonderful|fantastic|exciting|interesting');
  add('行きたい国','country','Where do you want to go?','I want to go to $country.');
  add('旅行に誘う','country','Where shall we go?', "Let's go to $country!");
  add('見られるもの','country','What can you see in $country?','You can see $sight.');
  add('食べられるもの','country','What can you eat in $country?','You can eat $dish.');
  add('訪れる場所と感想','country feeling','Anything else?','You can visit $city.',"It's $feeling.");
 }
 if(unit===5){
  obj('item','持ち物','T-shirt|cap|jacket|bag|pencil|eraser|notebook|ruler|pencil case|sweater|hat|shirt');
  obj('ingredient','食材','ham|cheese|egg|tuna|bacon|chicken|salmon|tomato|lettuce|beef|pork');
  add('持ち物の紹介','item','What is this?','This is my $item.');
  add('どこから来たか','country item','Where is it from?', "It's from $country.",'My $item is from $country.');
  add('国と地域','country','Where is $country?','$country is in $region.');
  add('サンドイッチの紹介','ingredient','Tell me about your sandwich.','My sandwich is $article $ingredient sandwich.');
  add('頭文字と食材','ingredient','What is $letter for?','$letter is for $ingredient.');
  add('食材の産地','ingredient country','Where is the $ingredient from?', "It's from $country.");
 }
 if(unit===6){
  slot('animal','生き物','subject',animals.map(a=>a[0]));
  act('help','できること','pick up trash|plant trees|save energy|clean beaches|use eco-friendly bags|clean rivers|support conservation groups|make a poster');
  add('生き物を救おう','animal',"Let's save the $animal!",'Nice idea!');
  add('すんでいる場所','animal','Where do $animal live?','$animal live in $habitat.');
  add('抱えている問題','animal','What is a problem for $animal?','$problem is a big problem.');
  add('生き物のためにできること','animal help','What can we do for $animal?','We can $help.');
 }
 if(unit===7){
  obj('event','学校行事','the school trip|sports day|the music festival|the school festival|the field trip|the swimming meet|the chorus contest|the entrance ceremony|the drama festival');
  obj('saw','見たもの','dolphins|pandas|elephants|monkeys|sea turtles|a castle|a temple|a shrine|a mountain');
  add('一番の思い出','event',"What's your best memory?",'My best memory is $event.');
  add('行った場所','town','What did you do?','We went to $town.');
  add('食べたもの','meal','What did you eat?','We ate $meal.');
  add('見たもの','saw','What did you see?','We saw $saw.');
  add('みんなでしたこと','sport','What did you do?','We played $sport.');
  add('行事の感想','event feeling','How was $event?','It was $feeling.');
 }
 if(unit===8){
  obj('club','部活動',DEKIRU_DATA.cards.filter(c=>c.category==='club_activities'&&c.displayGroup!=='category').map(c=>c.english));
  obj('job','職業','teacher|doctor|nurse|artist|astronaut|actor|baker|soccer player|baseball player|vet|pilot|scientist|singer|musician|police officer|programmer|zookeeper|dentist|writer|farmer|designer');
  act('future','したいこと','work at a hospital|work at a zoo|work at a school|live in Japan|live in Canada|help people|help animals|help children');
  act('skill','得意なこと',skills);
  obj('like','好きなもの','music|English|science|math|animals|soccer|baseball|art|cooking|reading');
  add('入りたい部活動','club','What club do you want to join?','I want to join the $club.');
  add('将来の職業','job','What do you want to be?','I want to be $article $job.');
  add('将来したいこと','future','What do you want to do?','I want to $future.','Good luck!');
  add('好きなこと','like','What do you like?','I like $like.');
  add('得意なこと','skill','What are you good at?', "I'm good at $skill.");
 }

 const dict=new Map();
 for(const c of DEKIRU_DATA.cards)if(c.displayGroup!=='category'&&!dict.has(c.english))dict.set(c.english,c);
 const alias={'plastic waste':'plastic','the ocean':'ocean','forests':'forest','rainforests':'rainforest','savannas':'savanna','bamboo forests':'forest','friend':'friends','singing':'sing','cooking':'cook','swimming':'swim','hamburgers':'hamburger','pancakes':'pancake','crepes':'crepe','animals':'dog','people':'friends','playing':'play','school':'elementary school',"I'm":'I',"Let's":'we','my':'I','your':'you','sat':'sit','was':'is','did':'do','sports day':'sports day'};
 const icons={what:'❓',"what's":'❓',where:'📍',when:'📅',how:'❔',time:'🕒',weekend:'📆',weekends:'📆',good:'👍',problem:'⚠',idea:'💡',nice:'👍',work:'💼',from:'←',at:'◎',in:'◎',to:'→',can:'○',best:'⭐',country:'🌎',weather:'🌤',club:'🏫',sport:'⚽',color:'🎨',sandwich:'🥪',food:'🍴','the Arctic':'❄','the pyramids':'🔺',fifteen:'15',thirty:'30','forty-five':'45',"o'clock":'00',luck:'🍀',region:'🌏'};
 function lookup(w){
  const base=w.replace(/^(the|my|an|a) /,'');
  const x=GradeSixPast[w]||alias[w]||alias[base]||base;
  if(x==='watch')return DEKIRU_DATA.cards.find(c=>c.english===x&&c.category==='personal_items');
  return dict.get(x)||dict.get(x.toLowerCase())||dict.get(x.replace(/s$/,''));
 }
 function image(w){
  if(w==='What'||w==="What's")return '../grade34/assets/cards/lets_try/what.png';
  if(/^[A-Z]$/.test(w)&&w!=='I')return '../grade34/assets/cards/lets_try/alphabet/upper-'+w+'.png';
  if(['a','is','it','at','in','do','did','to','the','an','are','was','for','be'].includes(w.toLowerCase()))return '';
  const c=lookup(w);return c?CardSet.source(c):'';
 }
 function symbol(w){return icons[w]||icons[w.toLowerCase()]||(/^\d+$/.test(w)?w:/^[A-Z]/.test(w)&&w.length>3?'🌏':'•')}
 function preview(w){return image(w)||image(w.split(' ').at(-1))||image(w.split(' ')[0])}
 function token(word,selectionKey='',role='',picture){
  const l=word.toLowerCase(),past=GradeSixPast[l];
  if(!role)role=/^(i|you|we|it|this|i'm|it's|let's)$/.test(l)?'subject':
   past||/^(go|see|eat|play|enjoy|live|help|join|want|visit|work|save|like|can|tell|be|do|make|study|watch|have|use|clean|walk|brush|take|get|wash|plant|support|pick)$/.test(l)?'verb':
   /^(a|an|the|my|your|at|in|from|for|to|of|on)$/.test(l)?'neutral':
   selectionKey?slots[selectionKey].role:'neutral';
  return {word,role,selectionKey,image:picture??image(word),imageTone:past?'sepia':'',symbol:symbol(word)};
 }
 function expand(w){
  if(!w.startsWith('$'))return [token(w)];
  let k=w.slice(1),text=values[k];
  const country=countries.find(row=>row[0]===values.country),animal=animals.find(row=>row[0]===values.animal);
  if(['sight','dish','city','region'].includes(k))return [token(country[{sight:3,dish:4,city:5,region:2}[k]],'country',['city','region'].includes(k)?'place':'object')];
  if(k==='habitat'||k==='problem')return [token(animal[k==='habitat'?1:2],'animal',k==='habitat'?'place':'subject')];
  if(k==='article'){const id=unit===8?'job':'ingredient';return [token(/^[aeiou]/.test(values[id])?'an':'a',id)]}
  if(k==='letter')return [token(values.ingredient[0].toUpperCase(),'ingredient')];
  if(k==='question'||k==='weekQuestion'){k=k==='question'?'daily':'weekend';text=values[k].replace('my ','your ')}
  if(['daily','weekend','future','help'].includes(k)){
   const parts=text.split(' ');
   return parts.map((x,i)=>token(x,k,i===0?'verb':/^(my|your|a|the|at|in|up|to|with)$/.test(x)?'neutral':'object',i===0?image(values[k])||image(x):undefined));
  }
  if(/^(a|an|the|my|playing) /.test(text)){
   const first=text.split(' ')[0];return [token(first,k,first==='playing'?'verb':'neutral'),token(text.slice(first.length+1),k,first==='playing'?'object':slots[k].role,image(text)||image(text.slice(first.length+1)))];
  }
  return [token(text,k)];
 }
 function lines(i){
  return lessons[i].rows.map(row=>{
   const tokens=row.slice(0,-1).split(' ').flatMap(expand);
   tokens[0].word=tokens[0].word.replace(/^./,c=>c.toUpperCase());
   return tokens;
  });
 }
 function pick(k,w){
  values[k]=w;
  if(k==='animal')values.help=animals.find(a=>a[0]===w)[3];
 }
 return {slots,values,lessons,lines,pick,options:k=>slots[k].options,preview,symbol,voice:w=>w};
};
