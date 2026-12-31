(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.NheSpeechLinks = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const publicBase = 'https://ruriru-app.github.io/DEKIRU-classroom/grade56/';

  const practiceTools = [
    {
      id: 'practice', title: 'PRACTICE MY SPEECH', path: 'practice-my-speech.html', preview: 'practice-speech',
      description: 'BUILD MY SPEECHの左側最下部にある「スピーチをコピーする」でコピーしたスピーチを貼り付け、「この英文で練習する」を押します。「文のお手本」を聞いてから「文を読む」で声に出しましょう。色が付いた単語はタップして個別に練習できます。'
    },
    {
      id: 'memorize', title: 'MEMORIZE MY SPEECH', path: 'memorize-my-speech.html', preview: 'memorize-speech',
      description: 'BUILD MY SPEECHの左側最下部にある「スピーチをコピーする」でコピーしたスピーチを貼り付け、「この英文を取り込む」を押します。難しさを選び、「スタート」で原稿を見ずに話しましょう。つまずいたら英文を確認して、もう一度挑戦できます。'
    }
  ];

  function entries(hasBuild, book, unit) {
    if (!hasBuild) return [];
    const build = {
      id: 'build', title: 'BUILD MY SPEECH',
      path: `build-my-speech.html?book=${encodeURIComponent(book)}&unit=${encodeURIComponent(unit)}`,
      description: 'カードで文を作り、まとめてスピーチを練習しよう'
    };
    return [build, ...practiceTools].map(entry => ({ ...entry, publicUrl: publicBase + entry.path }));
  }

  return Object.freeze({ entries, practiceTools });
});
