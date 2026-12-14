/* LocalStorage manager for Bookmarks, Search History & User Preferences */
window.JBStorage = (function () {
  const KEYS = {
    bookmarks: 'jb_lexicon_bookmarks_v2',
    history: 'jb_lexicon_history_v2',
    theme: 'jb_lexicon_theme_v2',
    fontSize: 'jb_lexicon_font_v2',
    quizBest: 'jb_lexicon_quiz_best_v2',
  };

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function getBookmarks() {
    return safeParse(localStorage.getItem(KEYS.bookmarks), []);
  }

  function isBookmarked(id) {
    return getBookmarks().includes(id);
  }

  function toggleBookmark(id) {
    const list = getBookmarks();
    const idx = list.indexOf(id);
    if (idx === -1) {
      list.unshift(id);
    } else {
      list.splice(idx, 1);
    }
    localStorage.setItem(KEYS.bookmarks, JSON.stringify(list));
    return idx === -1;
  }

  function clearBookmarks() {
    localStorage.setItem(KEYS.bookmarks, '[]');
  }

  function getHistory() {
    return safeParse(localStorage.getItem(KEYS.history), []);
  }

  function pushHistory(term) {
    const clean = String(term || '').trim();
    if (clean.length < 2) return;
    let list = getHistory().filter((item) => item.toLowerCase() !== clean.toLowerCase());
    list.unshift(clean);
    list = list.slice(0, 8);
    localStorage.setItem(KEYS.history, JSON.stringify(list));
  }

  function getTheme() {
    return localStorage.getItem(KEYS.theme) || 'light';
  }

  function setTheme(theme) {
    localStorage.setItem(KEYS.theme, theme);
  }

  function getFontSize() {
    return localStorage.getItem(KEYS.fontSize) || 'md';
  }

  function setFontSize(size) {
    localStorage.setItem(KEYS.fontSize, size);
  }

  function getQuizBest() {
    return Number(localStorage.getItem(KEYS.quizBest) || 0);
  }

  function setQuizBest(score) {
    if (score > getQuizBest()) {
      localStorage.setItem(KEYS.quizBest, String(score));
    }
  }

  return {
    getBookmarks,
    isBookmarked,
    toggleBookmark,
    clearBookmarks,
    getHistory,
    pushHistory,
    addHistory: pushHistory,
    getTheme,
    setTheme,
    getFontSize,
    setFontSize,
    getQuizBest,
    getBestQuiz: getQuizBest,
    setQuizBest,
    saveBestQuiz: setQuizBest,
  };
})();
