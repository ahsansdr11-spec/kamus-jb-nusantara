/* Interactive JB Dictionary Quiz Engine V2 */
window.JBQuiz = (function () {
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function generateQuestion(entries, category) {
    let pool =
      category && category !== 'Semua'
        ? entries.filter((e) => e.category === category)
        : entries.slice();
    if (pool.length < 4) pool = entries.slice();
    const picked = shuffle(pool).slice(0, 4);
    const target = picked[0];
    const options = shuffle(picked).map((item) => ({
      id: item.id,
      meaning: item.meaning,
      short_meaning: item.short_meaning || item.meaning,
      isCorrect: item.id === target.id,
    }));
    return {
      target,
      options,
      correctId: target.id,
    };
  }

  return { generateQuestion };
})();
