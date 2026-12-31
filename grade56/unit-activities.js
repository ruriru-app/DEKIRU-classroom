/* Unit assignments may also come from presets the teacher saved on this device. */
window.NheUnitActivities = (() => {
  'use strict';

  function assigned(book, unit) {
    const items = [], errors = [];
    const cards = new Map(window.DEKIRU_DATA.cards.map(card => [card.id, card]));
    function sample(question, ids) {
      return {question, cards: ids.slice(0, 6).map(id => cards.get(id)).filter(Boolean)
        .map(card => ({english: card.english, image: window.CardSet.source(card)}))};
    }

    for (const row of window.InterviewLinks.assigned(book, unit)) {
      items.push({
        title: row.title, teacherUrl: row.href, shareSetupUrl: row.href + '#rosterSelect',
        sample: sample(row.question, row.cardIds),
        summary: [row.instructions || row.description, '友だちに英語で質問し、聞き取った答えをシートに記録しましょう。'].filter(Boolean).join('\n'),
        interviewDelete: row.source === 'local' ? row.id : null
      });
    }
    if (window.InterviewLinks.error) errors.push('Interview: ' + window.InterviewLinks.error);

    const bingo = window.InterviewBingoLinks.assigned(book, unit);
    errors.push(...bingo.errors);
    for (const {preset, source} of bingo.items) {
      const url = window.InterviewBingoRoutes.prepareHref(preset.id, book, unit, source);
      items.push({
        title: preset.title, teacherUrl: url, shareSetupUrl: url + '#bingoDistribution',
        sample: sample(preset.expressions.template, preset.cardIds),
        summary: [preset.studentInstructions, '友だちと英語で質問と答えをやり取りしながら、ビンゴを目指しましょう。'].filter(Boolean).join('\n'),
        bingoDelete: source === 'local' ? preset.id : null
      });
    }

    try {
      for (const {preset, href, editHref} of window.TypingActivities.assigned(book, unit)) {
        const first = preset.entries[0];
        items.push({
          title: '英語タイピング　' + preset.title, teacherUrl: href, studentUrl: href, editHref,
          sample: {question: first.japanese, cards: [{english: first.english}]},
          summary: [preset.instructions, 'レベルと出題順を選んで「スタート」を押します。お手本や音声を手がかりに、英語をキーボードで入力しましょう。'].filter(Boolean).join('\n')
        });
      }
    } catch (e) { errors.push(e.message); }
    return {items, errors};
  }

  return {assigned};
})();
