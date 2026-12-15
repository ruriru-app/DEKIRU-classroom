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
  const units={
    'nh5:1':{main:["subjects","sports","foods","animals","upper5"],sub:[]},
    'nh5:2':{main:["months","dates","personal_items","states","lower5"],sub:["clothes","colors"]},
    'nh5:3':{main:["actions_5","instruments","sea_animals","sports"],sub:["states"]},
    'nh5:4':{main:["people","personality","actions_5","family"],sub:["sports","instruments"]},
    'nh5:5':{main:["directions","positions","town","impressions"],sub:["animals","nature"]},
    'nh5:6':{main:['foods','drinks','desserts','numbers','tastes'],sub:[]},
    'nh5:7':{main:['actions_5','seasons','impressions'],sub:['activities']},
    'nh5:8':{main:["jobs","personality","activities","actions_5","impressions"],sub:["people","family","sports"]},
    'nh6:1':{main:['activities','sports','personal_items'],sub:['months','dates','feelings','colors','people','family']},
    'nh6:2':{main:['daily_life','frequency'],sub:['numbers','days']},
    'nh6:3':{main:['past_actions','town','impressions'],sub:['weather','foods','desserts']},
    'nh6:4':{main:['actions_6','impressions'],sub:['animals','town','tastes']},
    'nh6:5':{main:['clothes','ingredients'],sub:['fruits_vegetables','stationery','personal_items']},
    'nh6:6':{main:['nature','sea_animals','living_things'],sub:['animals','bugs']},
    'nh6:7':{main:['past_actions','school_events'],sub:['meals','activities','impressions']},
    'nh6:8':{main:['club_activities','jobs'],sub:['school_events','activities','actions_6','subjects']}
  };
  window.NheUnits={get:(book,unit)=>units[book+':'+unit]||null};
})();
