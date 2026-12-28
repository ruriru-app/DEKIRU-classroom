(() => {
 'use strict';
 const from=new URLSearchParams(location.search).get('from');
 const returns={
   lt1:'index.html#/book/lt1',
   lt2:'index.html#/book/lt2',
   nh5:'../grade56/index.html#/book/nh5',
   nh6:'../grade56/index.html#/book/nh6',
   grade56:'../grade56/index.html#/'
 };
 const context=from?'?from='+encodeURIComponent(from):'';
 const back=document.getElementById('back');
 back.href=returns[from]||returns.lt1;
 if(from==='grade56')back.setAttribute('aria-label','5・6年生のトップへ戻る');
 document.getElementById('short-vowels-link').href='short-vowels/'+context;
 document.getElementById('silent-e-link').href='silent-e/'+context;
 document.getElementById('consonant-digraphs-link').href='consonant-digraphs/'+context;
 document.getElementById('vowel-teams-1-link')?.setAttribute('href','vowel-teams-1/'+context);
 document.getElementById('vowel-teams-2-link')?.setAttribute('href','vowel-teams-2/'+context);
 document.getElementById('consonant-blends-link')?.setAttribute('href','consonant-blends/'+context);
 document.getElementById('r-controlled-vowels-link')?.setAttribute('href','r-controlled-vowels/'+context);
 document.getElementById('plurals-link')?.setAttribute('href','plurals/'+context);
 document.getElementById('third-person-singular-link')?.setAttribute('href','third-person-singular/'+context);
 document.getElementById('past-tense-link')?.setAttribute('href','past-tense/'+context);
 document.getElementById('letter-sounds-link').href='letter-sounds.html'+context;
})();
