(() => {
  'use strict';
  const mapArtwork = 'assets/home-map.svg?v=2';
  const books = {
    nh5: {
      title: 'NEW HORIZON Elementary 5',
      grade: '5年生',
      islandLayer: '５年生',
      islandViewBox: '248 282 662 404',
      units: [
        {
          title: "Hello, friends!",
          focus: "名前のつづりや好きなものをたずねる",
          examples: ["How do you spell your name?", "What sport do you like?"]
        },
        {
          title: "Happy birthday!",
          focus: "誕生日や欲しいものをたずねる",
          examples: ["When is your birthday?", "What do you want for your birthday?"]
        },
        {
          title: "Can you play dodgeball?",
          focus: "can・can’t でできることを伝える",
          examples: ["Can you play the piano?", "Yes, I can. / No, I can’t."]
        },
        {
          title: "Who is this?",
          focus: "he・she を使って身近な人を紹介する",
          examples: ["This is Yui. She is my friend.", "She can play the piano."]
        },
        {
          title: "Let’s go to the zoo.",
          focus: "場所をたずね、道順を伝える",
          examples: ["Where is the zoo?", "Go straight. Turn left."]
        },
        {
          title: "At a restaurant.",
          focus: "料理を注文し、値段をたずねる",
          examples: ["What would you like?", "I’d like a hamburger. How much is it?"]
        },
        {
          title: "Welcome to Japan!",
          focus: "want to で行きたい場所やしたいことを伝える",
          examples: ["I want to go to Kyoto.", "I want to see a temple."]
        },
        {
          title: "Who is your hero?",
          focus: "あこがれの人と、その人の得意なことを紹介する",
          examples: ["My hero is my sister.", "She is good at swimming."]
        },
      ]
    },
    nh6: {
      title: 'NEW HORIZON Elementary 6',
      grade: '6年生',
      islandLayer: '６年生',
      islandViewBox: '1019 282 670 404',
      units: [
        {
          title: "This is me!",
          focus: "出身地や自分の宝物を伝える",
          examples: ["I’m from Japan.", "My treasure is my guitar."]
        },
        {
          title: "My Daily Schedule",
          focus: "時刻と頻度を使って、ふだんの生活を伝える",
          examples: ["What time do you usually get up?", "I usually get up at six."]
        },
        {
          title: "My Weekend",
          focus: "過去形で週末にしたことや感想を伝える",
          examples: ["How was your weekend?", "I went to the park. It was fun."]
        },
        {
          title: "Let’s see the world.",
          focus: "旅行に誘い、現地でできることを伝える",
          examples: ["Let’s go to Italy!", "You can see the Colosseum."]
        },
        {
          title: "Where is it from?",
          focus: "食材や持ち物がどこから来たかを伝える",
          examples: ["Where is the beef from?", "It’s from Australia."]
        },
        {
          title: "Save the animals.",
          focus: "生き物のすみかと、守るためにできることを伝える",
          examples: ["Sea turtles live in the ocean.", "We can pick up trash."]
        },
        {
          title: "My Best Memory",
          focus: "過去形で学校行事の思い出を伝える",
          examples: ["My best memory is our school trip.", "We went to Kyoto."]
        },
        {
          title: "My Future, My Dream",
          focus: "want to で入りたい部活や将来の夢を伝える",
          examples: ["I want to join the tennis club.", "I want to be a vet."]
        },
      ]
    },
  };
  const app = document.getElementById('app');
  let vocabulary = null;
  let pronunciation = null;
  let mapResizeObserver;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function activityTiles(key,unit) {
    const world=key==='nh6'&&unit===5?'<a class="feature-tile" href="../games/world-map.html?book=nh6&amp;unit=5"><strong>Map of the World</strong><p>国の場所・英語名・日本への輸入品を調べる</p></a>':'';
    const restaurant=key==='nh5'&&unit===6?`<div class="feature-tile town-entry-tile">
      <a class="town-entry-open" href="../games/ruriru-restaurant.html"><strong>RuRiRu RESTAURANT<br>1,000円チャレンジ</strong><p>メニューと値段を決めて、注文の合計1,000円を目指そう</p></a>
      <details class="restaurant-test-cards"><summary class="secondary-button">テスト用カードダウンロード</summary>
        <div class="town-entry-actions">
          <a class="secondary-button" href="downloads/restaurant-test-cards-9up.pdf" download>９枚配置（A4・４ページ）</a>
          <a class="secondary-button" href="downloads/restaurant-test-cards-12up.pdf" download>12枚配置（A4・３ページ）</a>
        </div>
      </details>
    </div>`:'';
    const burgerShop=key==='nh5'&&unit===6?'<div class="feature-tile town-entry-tile"><a class="town-entry-open" href="../Activities/ruriru-burger-shop/index.html" target="_blank" rel="noopener noreferrer"><strong>RuRiRu BURGER SHOP<br>接客ゲーム</strong><p>LEVEL 1〜4／店員になって注文を聞き取り、英語で会計しよう</p></a><div class="town-entry-actions"><small>別タブで開く ↗</small><button type="button" class="secondary-button" data-activity-copy="https://ruriru-app.github.io/DEKIRU-classroom/Activities/ruriru-burger-shop/index.html">児童用URLをコピー</button></div><p class="town-entry-status" role="status" hidden></p><input class="town-entry-url" aria-label="配信用URL" readonly hidden></div>':'';
    const partyShopping=key==='nh5'&&unit===6?`<div class="feature-tile town-entry-tile">
      <a class="town-entry-open" href="../Activities/ruriru-party-shopping/index.html" target="_blank" rel="noopener noreferrer">
        <strong>RuRiRu PARTY SHOPPING</strong><p>LEVEL 1〜4／英語で注文し、値段を聞いてパーティーの買い出しをしよう</p>
      </a>
      <div class="town-entry-actions"><small>別タブで開く ↗</small><button type="button" class="secondary-button" data-activity-copy="https://ruriru-app.github.io/DEKIRU-classroom/Activities/ruriru-party-shopping/index.html">児童用URLをコピー</button></div>
      <p class="town-entry-status" role="status" hidden></p><input class="town-entry-url" aria-label="配信用URL" readonly hidden>
    </div>`:'';
    const numberCatch=key==='nh5'&&unit===6?'<div class="feature-tile town-entry-tile"><a class="town-entry-open" href="../Activities/NUMBER_CATCH_v0.1.0.html" target="_blank" rel="noopener noreferrer"><strong>NUMBER CATCH!</strong><p>英語で聞こえた数字を入力して、正しく聞き取ろう</p></a><div class="town-entry-actions"><small>別タブで開く ↗</small><button type="button" class="secondary-button" data-activity-copy="https://ruriru-app.github.io/DEKIRU-classroom/Activities/NUMBER_CATCH_v0.1.0.html">児童用URLをコピー</button></div><p class="town-entry-status" role="status" hidden></p><input class="town-entry-url" aria-label="配信用URL" readonly hidden></div>':'';
    const town=key==='nh5'&&unit===5?'<div class="feature-tile town-entry-tile"><a class="town-entry-open" data-town-open href="../games/ruriru-town.html" target="_blank" rel="noopener noreferrer"><strong>RuRiRu Town<br>道案内</strong><p>スタート地点を選び、まっすぐ・左・右の指示で町を歩こう</p></a><div class="town-entry-actions"><small>別ウインドウで開く ↗</small><button type="button" class="secondary-button" data-town-copy="https://ruriru-app.github.io/DEKIRU-classroom/games/ruriru-town.html">児童用URLをコピー</button></div><p class="town-entry-status" role="status" hidden></p><input class="town-entry-url" aria-label="配信用URL" readonly hidden></div>':'';
    const townLevel2=key==='nh5'&&unit===5?'<div class="feature-tile town-entry-tile"><a class="town-entry-open" data-town-open href="../games/ruriru-town-level2.html" target="_blank" rel="noopener noreferrer"><strong>RuRiRu Town LEVEL 2<br>道案内 ― 少しだけ進もう</strong><p>Go straight for just a little bit. 半区画ずつ進み、交差点で曲がろう</p></a><div class="town-entry-actions"><small>別ウインドウで開く ↗</small><button type="button" class="secondary-button" data-town-copy="https://ruriru-app.github.io/DEKIRU-classroom/games/ruriru-town-level2.html">児童用URLをコピー</button></div><p class="town-entry-status" role="status" hidden></p><input class="town-entry-url" aria-label="配信用URL" readonly hidden></div>':'';
    const animals=key==='nh6'&&unit===6?'<div class="feature-tile town-entry-tile"><a class="town-entry-open" href="https://ruriru-app.github.io/DEKIRU-Endangered-Animals/" target="_blank" rel="noopener noreferrer"><strong>Endangered Animals<br>絶滅危惧種デジタル図鑑</strong><p>50種類の写真から、すむ場所・減っている理由・できることを調べよう</p></a><div class="town-entry-actions"><small>別タブで開く ↗</small><button type="button" class="secondary-button" data-activity-copy="https://ruriru-app.github.io/DEKIRU-Endangered-Animals/">児童用URLをコピー</button></div><p class="town-entry-status" role="status" hidden></p><input class="town-entry-url" aria-label="配信用URL" readonly hidden></div>':'';
    const townLevel3=key==='nh5'&&unit===5?'<div class="feature-tile town-entry-tile"><a class="town-entry-open" data-town-open href="../games/ruriru-town-level3.html" target="_blank" rel="noopener noreferrer"><strong>RuRiRu Town LEVEL 3<br>道案内 ― 声で案内しよう</strong><p>英語で一文ずつ話し、キャラクターを目的地まで案内しよう</p></a><div class="town-entry-actions"><small>別ウインドウで開く ↗</small><button type="button" class="secondary-button" data-town-copy="https://ruriru-app.github.io/DEKIRU-classroom/games/ruriru-town-level3.html">児童用URLをコピー</button></div><p class="town-entry-status" role="status" hidden></p><input class="town-entry-url" aria-label="配信用URL" readonly hidden></div>':'';
    return world+restaurant+burgerShop+partyShopping+numberCatch+town+townLevel2+townLevel3+animals+(window.InterviewLinks?.tiles(key,unit)||'')+(window.InterviewBingoLinks?.tiles(key,unit)||'')+(window.TypingActivities?.tiles(key,unit)||'');
  }
  const unitTabs = [
    ['words', 'Words'], ['phrases', 'Phrases'],
    ['sentences', 'Make Sentences'], ['activities', 'Activities']
  ];

  function wordPicker(categories, storageError) {
    return `<button type="button" class="word-settings-toggle" aria-expanded="false" aria-controls="unit-word-settings">カードセット・練習設定</button>
    <aside class="nhe-sidebar" id="unit-word-settings" aria-label="カードセット・練習設定">
      <div class="unit-word-tools">
        <div class="unit-saved-tools"><p class="nhe-save-status" role="status">${storageError ? '保存状態を読み込めませんでした。' : ''}</p></div>
      </div>
      <div class="unit-word-picker">
        <h2>使用する単語を選ぶ <small data-nhe-count></small></h2>
        <div class="unit-word-groups">${categories.map(({label, levels},index) => `<div class="word-group">
          <button type="button" class="word-group-open" data-word-picker aria-haspopup="dialog" aria-controls="word-group-${index}" aria-label="${escape(label)}の単語を個別に選ぶ">
            <span>${escape(label)}</span>
          </button>
          ${levels.map(g => `<label class="group-toggle" title="${escape(label)} ${g.levelLabel}（${g.cards.length}語）">
            <input type="checkbox" aria-label="${escape(label)} ${g.levelLabel}をまとめて選択" data-nhe-group="${escape(g.id)}" ${g.cards.length ? '' : 'disabled'}>
            <span lang="en">${g.levelLabel}</span>
          </label>`).join('')}
          <dialog id="word-group-${index}" class="nhe-set-dialog unit-word-dialog" aria-labelledby="word-title-${index}">
            <div class="word-dialog-heading"><h2 id="word-title-${index}">${escape(label)}</h2><form method="dialog"><button class="secondary-button">閉じる</button></form></div>
            ${levels.map(g => `<section><h3>${g.levelLabel} <small>${g.cards.length}語</small></h3>
              <div class="word-group-items">${g.cards.map(c => `<button type="button" class="word-chip" data-nhe-word="${escape(c.id)}" aria-pressed="false">${escape(c.english)}</button>`).join('')}</div>
            </section>`).join('')}
          </dialog>
        </div>`).join('')}</div>
      </div>
    </aside>
    <section class="content-panel nhe-practice" data-nhe-practice aria-label="発音練習">
      <div class="feature-heading">
        <h2>発音練習</h2>
        <div class="feature-toolbar"><span data-practice-count></span>
          <button type="button" class="fullscreen-button" aria-label="全画面表示" data-practice-fullscreen>⛶</button>
        </div>
      </div>
      <div class="feature-view"><div class="practice-scroll"></div></div>
    </section>`;
  }

  function renderUnit(key,book,unit,requestedTab) {
    const data=window.DEKIRU_DATA;
    const config=window.NheUnits.get(key,unit);
    const categories = [...config.main, ...config.sub].map((category, index) => {
      const label = data.categoryLabels[category];
      const levels = ['standard', 'plus'].flatMap(level => {
        const cards = data.cards.filter(card => card.category === category && card.displayGroup === level);
        if (level === 'plus' && cards.length === 0) return [];
        return [{
          id: category + ':' + level,
          label: label + (level === 'plus' ? ' Plus' : ''),
          levelLabel: level === 'plus' ? 'Plus' : 'Basic',
          initial: index < config.main.length && level === 'standard',
          cards
        }];
      });
      return {label, levels};
    });
    const groups = categories.flatMap(category => category.levels);
    const storageKey='dekiru:nhe-vocabulary:'+key+':'+unit+(key==='nh6'&&unit===5?':v2':'');
    let selected=groups.filter(g=>g.initial).flatMap(g=>g.cards.map(c=>c.id));
    let storageError=false;
    try {const saved=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(saved))selected=saved;} catch {storageError=true;}
    const available=new Set(groups.flatMap(g=>g.cards.map(c=>c.id)));
    vocabulary={groups,storageKey,selected:new Set(selected.filter(id=>available.has(id)))};
    const title=book.units[unit-1].title;
    document.title='Unit '+unit+' — '+title+' | '+book.title;
    const tiles=activityTiles(key,unit);
    let selectedTab = unitTabs.some(([id]) => id === requestedTab) ? requestedTab : 'words';
    try {
      if (sessionStorage.getItem('dekiru:nhe-return-activities') === key + ':' + unit) {
        if (!requestedTab) selectedTab = 'activities';
        sessionStorage.removeItem('dekiru:nhe-return-activities');
      }
    } catch {}
    const contents = {
      words: wordPicker(categories, storageError),
      phrases: `<aside class="phrase-sidebar" aria-label="練習項目">
        <h2>文で話そう</h2>
        <button type="button" class="phrase-topic-toggle" aria-controls="phrase-topics" aria-expanded="false">練習を選ぶ</button>
        <div class="phrase-topics" id="phrase-topics"></div>
        <div class="unit-phrase-entries"></div>
      </aside>
      <section class="travel7" aria-label="選んだ会話の練習"></section>`,
      sentences: '<p class="activity-hint">教材は準備中です。</p>',
      activities: tiles ? '<div class="feature-grid">' + tiles + '</div>' : '<p class="activity-hint">このUnitの活動は準備中です。</p>'
    };
    // Reuse the grade grid so its island follows the same intrinsic rows and breakpoints, even on a direct Unit link.
    app.innerHTML = `<div class="unit-backdrop" aria-hidden="true" inert>
      <div class="app-main">${gradeMenu(key, book)}</div>
    </div><div class="unit-page" data-book="${key}">
      <div class="unit-menu">
        <div class="activity-folder-bar">
          ${heading(title, book.title + ' Unit ' + unit, '#/book/' + key)}
          <div class="activity-tabs" role="tablist" aria-label="Unitの教材">
            ${unitTabs.map(([id, label]) => `<button type="button" role="tab" lang="en" data-folder="${id}"
              id="tab-${id}" aria-controls="unit-${id}" aria-selected="${selectedTab === id}"
              tabindex="${selectedTab === id ? 0 : -1}">${label}</button>`).join('')}
          </div>
        </div>
        ${unitTabs.map(([id]) => `<section class="activity-panel unit-panel" role="tabpanel" data-folder="${id}"
          id="unit-${id}" aria-labelledby="tab-${id}" tabindex="0" ${selectedTab === id ? '' : 'hidden'}>
          ${contents[id]}
        </section>`).join('')}
      </div>
      <div class="nhe-workspace" hidden><div class="nhe-content"></div></div>
    </div>`;
    if (selectedTab === 'sentences') renderUnitMakeSentences(key, unit);
    bindFolderTabs(id => {
      if (id === 'sentences') renderUnitMakeSentences(key, unit);
      history.replaceState(null, '', '#/unit/' + key + '/' + unit + '/' + id);
      pronunciation.tabChanged();
    });
    updateVocabulary(false);
    window.NheSavedSets.mount(app.querySelector('.nhe-sidebar'),{
      unit:key+':'+unit,groups,getSelected:()=>vocabulary.selected,
      apply:ids=>{vocabulary.selected=new Set(ids.filter(id=>available.has(id)));updateVocabulary();}
    });
    pronunciation=window.NhePractice.mount(app,()=>vocabulary.groups.flatMap(g=>g.cards).filter(c=>vocabulary.selected.has(c.id)),{book:key,unit});
  }
  function renderUnitMakeSentences(book, unit) {
    const panel = app.querySelector('#unit-sentences');
    if (panel.querySelector('.activity-list')) return;
    const hasBuild = window.SpeechPresets.list().some(preset => preset.book === book && preset.unit === unit);
    const entries = window.NheSpeechLinks.entries(hasBuild, book, unit);
    if (!entries.length) return;
    panel.innerHTML = `<nav class="activity-list-pane" aria-label="スピーチ教材">
      <ul class="activity-list">${entries.map((entry, index) => `<li><button type="button" class="activity-choice"
        aria-pressed="${index === 0}" aria-controls="speech-${entry.id}" lang="en">${escape(entry.title)}</button></li>`).join('')}</ul>
      </nav><div class="activity-overview-pane">${entries.map(entry => {
        const editor = entry.id === 'build';
        const item = { title: entry.title, teacherUrl: entry.path, studentUrl: entry.publicUrl, openLabel: '別ウインドウで開く' };
        const content = editor
          ? `<iframe class="speech-editor-frame" title="${escape(entry.title)} 文を作る" src="${escape(entry.path)}" allow="fullscreen; clipboard-write"></iframe>${activityLaunch(item)}`
          : activityOverview({ ...item, sampleImage: 'assets/' + entry.preview + '-preview.webp', summary: entry.description });
        return `<section class="activity-detail" id="speech-${entry.id}" aria-label="${escape(entry.title)}" ${editor ? '' : 'hidden'}>${content}</section>`;
      }).join('')}</div>`;
    const choices = panel.querySelectorAll('.activity-choice');
    for (const choice of choices) {
      choice.addEventListener('click', () => {
        for (const button of choices) {
          const active = button === choice;
          button.setAttribute('aria-pressed', String(active));
          document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
        }
      });
    }
  }
  async function copyActivityUrl(button){
    const tile=button.closest('.town-entry-tile,.activity-launch'),status=tile.querySelector('[role="status"]'),field=tile.querySelector('input[readonly]'),url=button.dataset.townCopy||button.dataset.activityCopy;
    button.disabled=true;field.hidden=true;status.hidden=false;status.textContent='コピーしています…';
    try{await navigator.clipboard.writeText(url);status.textContent='URLをコピーしました';}
    catch{field.value=url;field.hidden=false;field.focus();field.select();status.textContent='このURLを選択しました。手動でコピーしてください。';}
    finally{button.disabled=false;}
  }
  function openActivityWindow(event,link){
    // Preserve native modified-click behavior and use target=_blank as a fallback.
    if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    let popup;try{popup=window.open('about:blank','_blank','popup,width=1280,height=800');}catch{return;}
    if(!popup)return;
    popup.opener=null;popup.location.replace(link.href);event.preventDefault();
  }
  function updateVocabulary(save=true) {
    if(!vocabulary)return;
    const {groups,selected,storageKey}=vocabulary;
    app.querySelectorAll('[data-nhe-group]').forEach(input=>{
      const group=groups.find(g=>g.id===input.dataset.nheGroup);
      const count=group.cards.filter(c=>selected.has(c.id)).length;
      input.checked=count>0&&count===group.cards.length;
      input.indeterminate=count>0&&count<group.cards.length;
    });
    app.querySelectorAll('[data-nhe-word]').forEach(button=>{
      const active=selected.has(button.dataset.nheWord);
      button.setAttribute('aria-pressed',String(active));button.classList.toggle('off',!active);
    });
    app.querySelector('[data-nhe-count]').textContent='使用 '+selected.size+'語';
    pronunciation?.refresh();
    if(save)try{localStorage.setItem(storageKey,JSON.stringify([...selected]));app.querySelector('.nhe-save-status').textContent='';}catch{app.querySelector('.nhe-save-status').textContent='このブラウザーに選択を保存できません。';}
  }
  function heading(title, subtitle, back) {
    const eyebrow = subtitle ? `<p class="eyebrow">${subtitle}</p>` : '';
    return `<section class="page-heading"><button class="back-button" data-route="${back}" aria-label="戻る"><img src="../grade34/assets/ui/originals/戻る.svg" alt=""></button><div>${eyebrow}<h1>${title}</h1></div></section>`;
  }
  function folderActivity(title, url, preview, summary, unitLabel = '', studentUrl = url) {
    return { title, unitLabel, summary, sampleImage: 'assets/' + preview + '-preview.webp',
      teacherScreen: 'ゲーム', teacherUrl: url, studentUrl };
  }

  function speechActivity(grade, instructions) {
    const book = 'nh' + grade;
    const presets = window.SpeechPresets?.list() || [];
    const variants = books[book].units.map((unit, index) => {
      const number = index + 1;
      const label = 'Unit' + number;
      if (!presets.some(preset => preset.book === book && preset.unit === number)) return { label };
      return {
        label,
        unitTitle: unit.title,
        url: 'build-my-speech.html?book=' + book + '&unit=' + number,
        sampleImage: 'assets/speech-' + grade + '-' + number + '-preview.webp?v=all-units-1',
        summary: instructions[number] + (grade === 6 ? '「＋ 自由英作を追加」で自分の文も加えられます。まとめを開いて発表を練習しましょう。' : '')
      };
    });
    return { title: 'BUILD MY SPEECH', teacherScreen: 'ゲーム', variantType: 'unit', variants };
  }

  const activityCatalog = {
    Grade5: [{
      title: 'RuRiRu Town',
      unitLabel: 'Unit5',
      teacherScreen: 'ゲーム',
      variants: [{
        label: 'Level 1',
        url: '../games/ruriru-town.html',
        sampleImage: 'assets/ruriru-town-preview.webp',
        summary: 'Unit 5「Let’s go to the zoo.」の道案内ゲームです。「START」のA〜Nから出発地点を選びます。「GO STRAIGHT」で次の交差点まで進み、「TURN LEFT」「TURN RIGHT」で左や右を向きます。ペアで目的地を決めたら、一人が英語で道を案内し、もう一人が聞いたとおりにキャラクターを動かしてみましょう。'
      }, {
        label: 'Level 2',
        url: '../games/ruriru-town-level2.html',
        sampleImage: 'assets/ruriru-town-level2-preview.webp',
        summary: 'A〜Nから出発地点を選びます。「Go straight.」で1区画、「Go straight for just a little bit.」で半区画進みます。左右に曲がれるのは交差点です。ペアで町の施設を一つ決め、進む距離も英語で伝えて、お店や建物の前まで案内してみましょう。'
      }, {
        label: 'Level 3',
        url: '../games/ruriru-town-level3.html',
        sampleImage: 'assets/ruriru-town-level3-preview.webp',
        summary: 'A〜Nから出発地点を選び、地図か一覧で目的地を決めます。「音声入力」を押して「Go straight.」などの指示を一文ずつ話しましょう。聞き取った英文を確認して「動かす」を押します。目的地が見えたら「You can see it on your right.」のように、どちら側にあるか伝えてゴールしましょう。'
      }]
    }, {
      title: 'RuRiRu RESTAURANT（1,000円チャレンジ）',
      unitLabel: 'Unit6',
      summary: 'メイン、ドリンク、サイド＆デザートの3つから5品ずつ選び、値段を決めて開店します。店員役は「What would you like?」、お客さん役は「I’d like a hamburger, please.」のように英語で注文をやり取りしましょう。注文が決まったら「FINISH ORDERING」を押し、注文した品を一つずつ会計欄に移します。「TOTAL」を押して、合計が1,000円ぴったりになったか確かめましょう。',
      sampleImage: 'assets/ruriru-restaurant-preview.webp',
      teacherUrl: '../games/ruriru-restaurant.html',
      teacherScreen: 'ゲーム',
      studentUrl: '../games/ruriru-restaurant.html'
    }, {
      title: 'RuRiRu BURGER SHOP',
      unitLabel: 'Unit6',
      summary: 'ハンバーガー店の店員になって、英語で接客しましょう。初めはLEVEL 1の屋台を選び、マイクを確認して開店します。「What would you like?」とたずね、お客さんの注文を聞いて、商品の「＋」で必要な数をトレーにのせます。「Here you are.」と品物を渡し、合計金額を「It’s ～ yen.」と伝えましょう。星を3つ獲得すると、次のお店で遊べます。',
      sampleImage: 'assets/ruriru-burger-shop-preview.webp',
      teacherUrl: '../Activities/ruriru-burger-shop/index.html',
      teacherScreen: 'ゲーム',
      studentUrl: '../Activities/ruriru-burger-shop/index.html'
    }, {
      title: 'RuRiRu PARTY SHOPPING',
      unitLabel: 'Unit6',
      summary: 'お客さんになって、パーティーの買い出しに出かけましょう。買い物リストの店名を押して入店し、「I’d like …, please.」で品物と数をまとめて注文します。「How much is it?」とたずねたら、聞こえた金額をテンキーで入力して「支払う」を押しましょう。リストの品物が全部そろったら「会場へ向かう」を押します。',
      sampleImage: 'assets/ruriru-party-shopping-preview.webp',
      teacherUrl: '../Activities/ruriru-party-shopping/index.html',
      teacherScreen: 'ゲーム',
      studentUrl: '../Activities/ruriru-party-shopping/index.html'
    }, {
      title: 'NUMBER CATCH!',
      unitLabel: 'Unit6',
      summary: '英語で聞こえた数を、数字で答えるゲームです。10問か20問を選んで「START」を押しましょう。聞こえた数字をテンキーで入力し、「CHECK」で答え合わせをします。もう一度聞きたいときは「NORMAL」、ゆっくり聞きたいときは「SLOW」を押します。間違えても、同じ問題にもう一度挑戦できます。',
      sampleImage: 'assets/number-catch-preview.webp',
      teacherUrl: '../Activities/NUMBER_CATCH_v0.1.0.html',
      teacherScreen: 'ゲーム',
      studentUrl: '../Activities/NUMBER_CATCH_v0.1.0.html'
    },
      speechActivity(5, {
        1: '名前を選ぶとつづりも変わります。好きな教科を選び、ペアで質問する役と答える役を交代しましょう。',
        2: '誕生日の月・日と欲しい物を選びます。ペアで誕生日とプレゼントについてたずね合いましょう。',
        3: 'スポーツや楽器を選び、「できる」「できない」を切り替えます。ペアでできることをたずね合いましょう。',
        4: '身近な人を一人選び、名前、自分との関係、得意なこと、人柄を順に紹介しましょう。',
        6: '料理、飲み物、値段を選びます。店員役とお客さん役に分かれて、注文から会計までやり取りしましょう。',
        8: 'あこがれの人を選び、得意なことや人柄を紹介しましょう。仕事についての文も加えられます。',
        5: '目的地を決めて、曲がる方向や進む距離を英語で伝えます。',
        7: '日本で行きたい場所を選び、そこでしてみたいことや楽しみたいことを伝えます。'
      })
    ],
    Grade6: [
      folderActivity('Map of the World', '../games/world-map.html?book=nh6&unit=5', 'world-map',
        '地図上の国をタップするか、国名を検索して選びましょう。スピーカーボタンで英語の国名を聞けます。日本への輸入品が収録されている国では、品物と英語名も調べられます。「Where is it from?」とたずね合ってみましょう。',
        'Unit5', '../games/world-map.html?student=1'),
      folderActivity('Endangered Animals', 'https://ruriru-app.github.io/DEKIRU-Endangered-Animals/', 'endangered-animals',
        '気になる動物の写真を選び、「もっと知る」を押します。すんでいる場所や数が減っている理由を読みましょう。動物を守るためにできることを一つ選び、「We can …」を使って友だちに伝えてみましょう。', 'Unit6'),
      speechActivity(6, {
        1: '名前と出身地から始めて、話せる言葉、好きなこと、自分の宝物を紹介しましょう。',
        2: '朝・午後・夜の行動、時刻、頻度を選んで、自分の一日を紹介しましょう。',
        3: '行った場所、楽しんだこと、食べたもの、感想を選んで、週末の出来事を過去形で発表しましょう。',
        4: '行きたい国を選び、その国で食べられるもの、見られるもの、訪ねられる場所を紹介しましょう。',
        8: '中学校で入りたい部活動とその理由、将来なりたい職業や働きたい場所を伝えましょう。',
        5: '自分の持ち物を選び、どこの国から来たのかを紹介します。',
        6: '紹介したい動物を選び、すみかや、その動物のためにできることを伝えます。',
        7: '心に残った学校行事を選び、したことや感想を過去形で伝えます。'
      })
    ],
    others: [{
      title: 'Alphabet Bingo',
      summary: '大文字・小文字を選び、26文字のうち25文字を5×5のマスに並べます。「おまかせで並べる」も使えます。シートが完成したら、先生が抽選した文字をタップして○をつけ、たて・よこ・ななめのビンゴを目指します。',
      sampleImage: 'assets/alphabet-bingo-sheet-preview.webp',
      teacherUrl: '../grade34/alphabet-bingo.html?view=draw',
      teacherScreen: '抽選画面',
      studentUrl: '../grade34/alphabet-bingo-sheet.html',
      openStudentGame: true,
      printSheets: [
        { paper: 'B5縦 1人分', uppercase: 'downloads/alphabet-bingo-uppercase-b5.pdf', lowercase: 'downloads/alphabet-bingo-lowercase-b5.pdf' },
        { paper: 'B4横 2人分', uppercase: 'downloads/alphabet-bingo-uppercase-b4-2up.pdf', lowercase: 'downloads/alphabet-bingo-lowercase-b4-2up.pdf' }
      ]
    }, {
      title: 'Alphabet Touch',
      summary: '文字の種類とレベルを選び、「START」を押します。画面に並んだ文字を、大文字なら A → B → C、小文字なら a → b → c の順にタップしましょう。「組み合わせ」では A → a → B → b と交互に進みます。最後の文字までタップすると、クリアタイムと自己ベストを確認できます。',
      sampleImage: 'assets/alphabet-touch-preview.webp',
      teacherUrl: '../games/index.html#/alphabetTouch',
      teacherScreen: 'ゲーム',
      studentUrl: window.GamesLinks?.alphabet()
    },
      ...window.NheSpeechLinks.practiceTools.map(entry => folderActivity(entry.title, entry.path, entry.preview, entry.description))
    ]
  };

  function activityOverview(activity) {
    const title = activity ? escape(activity.title) : '教材プレビュー';
    if (!activity?.variants) return `<h2>${title}</h2>${activityContent(activity)}`;
    const selected = activity.variants.find(variant => variant.url);
    const units = activity.variantType === 'unit';
    return `<div class="activity-level-heading">
      <h2>${title}</h2>
      <div class="activity-levels${units ? ' activity-units' : ''}" role="group" aria-label="${title}の${units ? '単元' : 'レベル'}">
        ${activity.variants.map((variant, index) => `<button type="button" data-variant="${index}"
          aria-pressed="${variant === selected}" ${variant.url ? '' : 'disabled title="準備中"'}>${escape(variant.label)}</button>`).join('')}
      </div>
    </div>
    <div class="activity-level-content">${selected ? activityContent(activity, selected) : '<p class="activity-hint">教材は準備中です。</p>'}</div>`;
  }

  function activityContent(activity, variant) {
    const item = variant ? { ...activity, ...variant, title: activity.title + ' ' + variant.label,
      teacherUrl: variant.url, studentUrl: variant.url } : activity;
    const preview = item?.sampleImage
      ? `<img loading="lazy" src="${escape(item.sampleImage)}" alt="${escape(item.title)}の児童用画面">`
      : `<span>${item ? 'サンプル画面は準備中です。' : 'サンプル画面'}</span>`;
    return `${item?.unitTitle ? `<h3 class="speech-unit-title" lang="en">${escape(item.unitTitle)}</h3>` : ''}
      <figure class="activity-preview">${preview}</figure>
      <div class="activity-summary" aria-live="polite">
        ${item ? `<p>${escape(item.summary)}</p>` : '<p class="activity-hint">教材を選ぶと、ここに説明が表示されます。</p>'}
      </div>
      ${activityLaunch(item)}`;
  }

  function activityLaunch(item) {
    const screen = escape(item?.teacherScreen || '教師用画面');
    const openLabel = item?.openLabel ? escape(item.openLabel) : `${screen}を開く`;
    const teacherLabel = `${openLabel} <span aria-hidden="true">↗</span>`;
    const teacher = item?.teacherUrl
      ? `<a data-activity-open href="${escape(item.teacherUrl)}" target="_blank" rel="noopener noreferrer"
           aria-label="${item.openLabel ? escape(item.title) : screen}を別ウインドウで開く">${teacherLabel}</a>`
      : `<button type="button" disabled>${teacherLabel}</button>`;
    const student = item?.studentUrl
      ? `data-activity-copy="${escape(new URL(item.studentUrl, document.baseURI).href)}"` : 'disabled';
    const game = item?.openStudentGame && item.studentUrl
      ? `<a data-activity-open href="${escape(item.studentUrl)}" target="_blank" rel="noopener noreferrer"
          aria-label="ゲームを別ウインドウで開く">ゲームを開く <span aria-hidden="true">↗</span></a>` : '';
    const printSheets = item?.printSheets?.length ? `<form class="activity-print" aria-label="手書き用ビンゴシート"
        action="${escape(item.printSheets[0].uppercase)}" method="get" target="_blank" rel="noopener noreferrer">
      <strong>手書き用ビンゴシート</strong>
      <div class="activity-print-controls">
        <select aria-label="文字の種類" data-sheet-case>
          <option value="uppercase">大文字用</option><option value="lowercase">小文字用</option>
        </select>
        <select aria-label="用紙と人数" data-sheet-paper>
          ${item.printSheets.map(sheet => `<option data-uppercase="${escape(sheet.uppercase)}"
            data-lowercase="${escape(sheet.lowercase)}">${escape(sheet.paper)}</option>`).join('')}
        </select>
        <input type="hidden" name="v" value="2">
        <button type="submit">PDF作成</button>
      </div>
    </form>` : '';
    return `<div class="activity-launch">
        ${printSheets}
        <div class="activity-launch-buttons">
          ${game}
          ${teacher}
          <button type="button" ${student}>児童配布用URLをコピー</button>
        </div>
        <p role="status" hidden></p>
        <input type="url" aria-label="児童配布用URL" readonly hidden>
      </div>`;
  }

  function renderActivityFolders(requestedFolder) {
    const folders = Object.keys(activityCatalog);
    const previous = app.querySelector('.activity-tabs [aria-selected="true"]')?.dataset.folder;
    const selected = folders.includes(requestedFolder) ? requestedFolder : previous || folders[0];
    document.title = 'Activities & Games | DEKIRU Classroom';
    app.innerHTML = `<div class="activity-folders">
      <div class="activity-folder-bar">
        ${heading('Activities &amp; Games', '', '#/')}
        <div class="activity-tabs" role="tablist" aria-label="教材フォルダ">
          ${folders.map(name => `<button type="button" role="tab" lang="en" data-folder="${name}"
            id="tab-${name}" aria-controls="folder-${name}" aria-selected="${name === selected}"
            tabindex="${name === selected ? 0 : -1}">${name}</button>`).join('')}
        </div>
      </div>
      ${folders.map(name => `<section class="activity-panel" role="tabpanel" data-folder="${name}"
        id="folder-${name}" aria-labelledby="tab-${name}" tabindex="0" ${name === selected ? '' : 'hidden'}>
        <div class="activity-list-pane">
          ${activityCatalog[name].length ? `<ul class="activity-list" aria-label="教材を選ぶ">
            ${activityCatalog[name].map((item, index) => `<li><button type="button"
              class="activity-choice" data-item="${index}" aria-pressed="${index === 0}"
              aria-controls="overview-${name}">${escape(item.title)}${item.unitLabel ? ` <small class="activity-unit-label">${escape(item.unitLabel)}</small>` : ''}</button></li>`).join('')}
          </ul>` : '<p class="activity-hint">教材は準備中です。</p>'}
        </div>
        <div class="activity-overview-pane">
          <div class="activity-detail" id="overview-${name}">${activityOverview(activityCatalog[name][0])}</div>
        </div>
      </section>`).join('')}
    </div>`;

    for (const panel of app.querySelectorAll('.activity-panel')) {
      const choices = panel.querySelectorAll('.activity-choice');
      const overview = panel.querySelector('.activity-detail');
      for (const choice of choices) {
        choice.addEventListener('click', () => {
          if (choice.getAttribute('aria-pressed') === 'true') return;
          const item = activityCatalog[panel.dataset.folder][Number(choice.dataset.item)];
          for (const button of choices) {
            button.setAttribute('aria-pressed', String(button === choice));
          }
          overview.innerHTML = activityOverview(item);
        });
      }
      overview.addEventListener('click', event => {
        const button = event.target.closest('button[data-variant]');
        if (!button || button.disabled || button.getAttribute('aria-pressed') === 'true') return;
        const choice = panel.querySelector('.activity-choice[aria-pressed="true"]');
        const activity = activityCatalog[panel.dataset.folder][choice.dataset.item];
        for (const other of overview.querySelectorAll('button[data-variant]')) {
          other.setAttribute('aria-pressed', String(other === button));
        }
        overview.querySelector('.activity-level-content').innerHTML = activityContent(activity, activity.variants[button.dataset.variant]);
      });
    }
    bindFolderTabs(id => history.replaceState(null, '', '#/activities/' + id));
  }

  function bindFolderTabs(onSelect) {
    const tabs = Array.from(app.querySelectorAll('.activity-tabs [role="tab"]'));
    function selectTab(selectedTab) {
      for (const tab of tabs) {
        const active = tab === selectedTab;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
      }
      onSelect(selectedTab.dataset.folder);
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab));
      tab.addEventListener('keydown', event => {
        const next = {
          ArrowRight: (index + 1) % tabs.length,
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        }[event.key];
        if (!Number.isInteger(next)) return;
        event.preventDefault();
        tabs[next].focus();
        selectTab(tabs[next]);
      });
    });
  }
  function gradeMenu(key, book) {
    return heading(book.title, '', '#/') + `
        <section class="unit-grid" data-book="${key}" aria-label="${book.grade}の単元一覧">
          ${book.units.map(({title, focus, examples}, index) => {
            const number = index + 1;
            return `<button type="button" class="unit-tile" data-route="#/unit/${key}/${number}"
                aria-labelledby="unit-${number}-label unit-${number}-title" aria-describedby="unit-${number}-focus unit-${number}-examples">
              <span class="unit-kicker" id="unit-${number}-label" lang="en">Unit ${number}</span>
              <strong id="unit-${number}-title" lang="en">${escape(title)}</strong>
              <span class="unit-focus" id="unit-${number}-focus">${escape(focus)}</span>
              <span class="unit-examples" id="unit-${number}-examples" lang="en">
                ${examples.map(line => `<span>${escape(line)}</span>`).join('')}
              </span>
            </button>`;
          }).join('')}
          <div class="unit-island">
            <svg viewBox="${book.islandViewBox}" preserveAspectRatio="xMidYMin meet">
              <a href="#/" aria-label="${book.grade}の島から5・6年生用トップページへ">
                <title>5・6年生用トップページに戻る</title>
                <use href="${mapArtwork}#${book.islandLayer}"></use>
              </a>
            </svg>
          </div>
        </section>`;
  }

  function render() {
    mapResizeObserver?.disconnect();
    pronunciation?.close();pronunciation=null;
    vocabulary=null;
    const [page,key,number,tab] = location.hash.replace(/^#\/?/,'').split('/');
    const book=books[key];
    if(page==='phonics' && (key==='nh5' || key==='nh6')) {
      location.replace('../grade34/phonics.html?from='+key);
      return;
    }
    document.title='DEKIRU Classroom for Grade 5 & 6';
    if(page==='book' && book) {
      document.title=book.title+' | DEKIRU Classroom';
      app.innerHTML = gradeMenu(key, book);
    } else if(book && page==='unit' && window.NheUnits.get(key,number)) {
      renderUnit(key,book,Number(number),tab);
    } else if(book && (page==='phonics' || (page==='unit' && /^[1-8]$/.test(number)))) {
      const title=page==='phonics'?'Phonics':`Unit ${number} — ${book.units[Number(number)-1].title}`;
      document.title=title+' | '+book.title;
      app.innerHTML=heading(title,book.title,'#/book/'+key)+`<section class="hero"><h2>準備中</h2><p>${page==='phonics'?'カードの収録・表示方法は、これから追加します。':'このUnitの教材は、これから追加します。'}</p></section>`;
      const tiles=page==='unit'?activityTiles(key,Number(number)):'';
      if(tiles)app.insertAdjacentHTML('beforeend','<section class="hero"><h2>Activities</h2><div class="feature-grid">'+tiles+'</div></section>');
    } else if (page === 'activities') {
      renderActivityFolders(key);
    } else {
      app.innerHTML = `<nav class="island-map" aria-label="5・6年生の教材を選ぶ">
        <img src="${mapArtwork}" width="1920" height="1080" alt="" draggable="false">
        <svg class="island-layer-links" viewBox="0 0 1920 1080" role="group" aria-label="教材の島">
          <a class="map-grade5" href="#/book/nh5" aria-label="Grade 5　5年生のUnit一覧">
            <use href="${mapArtwork}#${books.nh5.islandLayer}"></use>
          </a>
          <a class="map-grade6" href="#/book/nh6" aria-label="Grade 6　6年生のUnit一覧">
            <use href="${mapArtwork}#${books.nh6.islandLayer}"></use>
          </a>
          <a class="map-activities" href="#/activities" aria-label="Activities and Games">
            <use href="${mapArtwork}#Activities-and-games"></use>
          </a>
        </svg>
        <a class="map-phonics" href="../grade34/phonics.html?from=grade56" aria-label="Phonics　文字と音の練習"></a>
      </nav>`;
      // Center the first view while allowing a wide map to be panned on smaller screens.
      const centerMap = () => { app.scrollLeft = (app.scrollWidth - app.clientWidth) / 2; };
      centerMap();
      mapResizeObserver = new ResizeObserver(centerMap);
      mapResizeObserver.observe(app);
    }
    window.scrollTo(0,0);
  }
  app.addEventListener('click',event=>{
    const copy=event.target.closest('[data-town-copy],[data-activity-copy]');
    if(copy){copyActivityUrl(copy);return;}
    const activity=event.target.closest('[data-town-open],[data-activity-open]');
    if(activity){openActivityWindow(event,activity);return;}
    const picker=event.target.closest('[data-word-picker]');
    if(picker){document.getElementById(picker.getAttribute('aria-controls')).showModal();return;}
    const word=event.target.closest('[data-nhe-word]');
    if(word&&vocabulary){const id=word.dataset.nheWord;vocabulary.selected.has(id)?vocabulary.selected.delete(id):vocabulary.selected.add(id);updateVocabulary();return;}
    const target=event.target.closest('[data-route]');
    if(target) location.hash=target.dataset.route;
  });
  app.addEventListener('submit', event => {
    const form = event.target;
    if (!form.matches('.activity-print')) return;
    const letterCase = form.querySelector('[data-sheet-case]').value;
    const paper = form.querySelector('[data-sheet-paper]').selectedOptions[0];
    form.action = paper.dataset[letterCase];
  });
  app.addEventListener('change',event=>{
    const input=event.target.closest('[data-nhe-group]');
    if(!input||!vocabulary)return;
    vocabulary.groups.find(g=>g.id===input.dataset.nheGroup).cards.forEach(c=>input.checked?vocabulary.selected.add(c.id):vocabulary.selected.delete(c.id));
    updateVocabulary();
  });
  async function start(){
    const migrate=()=>window.NheMigration.run(localStorage);
    let result;
    try{
      if(window.NheMigration.isComplete(localStorage))result={ok:true};
      else if(navigator.locks)result=await navigator.locks.request('dekiru-nhe-unit-migration',migrate);
      else{app.innerHTML='<section class="hero"><h1>安全な移行のため、対応ブラウザーで開いてください</h1><p>ChromeまたはEdgeの新しいバージョンで、公開サイトを開き直してください。保存済みデータは変更していません。</p></section>';return;}
    }catch(error){result={ok:false};}
    if(!result.ok){app.innerHTML='<section class="hero"><h1>保存データの移行を完了できませんでした</h1><p>元データを保護するため、編集を停止しています。ブラウザーの保存領域を確認してから、この画面を再読み込みしてください。</p><button onclick="location.reload()">再読み込み</button></section>';return;}
    window.addEventListener('hashchange',render);
    window.addEventListener('storage',event=>{if(event.key===window.TypingStore?.KEY)render();});
    render();
  }
  start();
})();

