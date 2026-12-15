(() => {
  const data=window.DEKIRU_DATA;
  if(data)for(const upper of [true,false]){
    const category=upper?'upper5':'lower5';
    data.categoryLabels[category]=upper?'アルファベット大文字':'アルファベット小文字';
    for(let i=0;i<26;i++){
      const english=String.fromCharCode((upper?65:97)+i);
      data.cards.push({category,english,speech:english.toUpperCase(),japanese:upper?'大文字':'小文字',id:category+'_'+i,displayGroup:'standard',pictureUrl:'../grade34/assets/cards/lets_try/alphabet/'+(upper?'upper-':'lower-')+english+'.png'});
    }
  }
  if(data&&window.GradeSixPlaces){
    data.categoryLabels.world6='世界の国';
    for(const [english,japanese] of GradeSixPlaces){
      const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><circle cx="90" cy="90" r="84" fill="#e4f6ff"/><text x="90" y="87" text-anchor="middle" font-size="65">🌏</text><text x="90" y="129" text-anchor="middle" font-size="20" fill="#375a78">'+japanese+'</text></svg>';
      data.cards.push({category:'world6',english,japanese,speech:english,id:'world6_'+english,displayGroup:'standard',pictureUrl:'data:image/svg+xml,'+encodeURIComponent(svg)});
    }
  }
  const units={
    'nh5:1':{main:["subjects","sports","foods","animals","upper5"],sub:[]},
    'nh5:2':{main:["months","dates","personal_items","states","lower5"],sub:["clothes","colors"]},
    'nh5:3':{main:["actions_5","instruments","sea_animals","sports"],sub:["states"]},
    'nh5:4':{main:["people","personality","actions_5","family"],sub:["sports","instruments"]},
    'nh5:5':{main:["directions","positions","town","impressions"],sub:["animals","nature"]},
    'nh5:6':{main:['foods','drinks','desserts','numbers','tastes'],sub:[]},
    'nh5:7':{main:['actions_5','seasons','impressions'],sub:['activities']},
    'nh5:8':{main:["jobs","personality","activities","actions_5","impressions"],sub:["people","family","sports"]},
    'nh6:1':{main:["world6","activities","sports","personal_items","people","family"],sub:["months","dates","feelings","colors"]},
    'nh6:2':{main:["daily_life","frequency","numbers"],sub:["days"]},
    'nh6:3':{main:["past_actions","town","impressions","sports","weather"],sub:["foods","desserts","activities"]},
    'nh6:4':{main:["world6","actions_6","impressions","town"],sub:["animals","tastes","foods"]},
    'nh6:5':{main:["world6","clothes","ingredients","stationery"],sub:["fruits_vegetables","personal_items"]},
    'nh6:6':{main:["nature","sea_animals","living_things","animals"],sub:["bugs"]},
    'nh6:7':{main:["past_actions","school_events","town","impressions"],sub:["meals","activities","foods"]},
    'nh6:8':{main:["club_activities","jobs","actions_6","impressions"],sub:["school_events","activities","subjects"]},
  };
  window.NheUnits={get:(book,unit)=>units[book+':'+unit]||null};
})();
