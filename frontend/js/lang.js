// lang.js — Hindi/English language toggle
// Usage: add data-hi="..." data-en="..." to any element

(function () {
  const LANG_KEY = 'shram_lang';

  function setLang(lang) {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';

    document.querySelectorAll('[data-hi]').forEach(el => {
      el.textContent = lang === 'hi' ? el.dataset.hi : (el.dataset.en || el.dataset.hi);
    });

    document.querySelectorAll('[data-ph-hi]').forEach(el => {
      el.placeholder = lang === 'hi' ? el.dataset.phHi : (el.dataset.phEn || el.dataset.phHi);
    });

    document.body.classList.toggle('lang-en', lang !== 'hi');

    document.querySelectorAll('.lang-toggle button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
  }

  function toggleLang() {
    const current = localStorage.getItem(LANG_KEY) || 'hi';
    setLang(current === 'hi' ? 'en' : 'hi');
  }

  // Expose globally
  window.setLang = setLang;
  window.toggleLang = toggleLang;
  window.getCurrentLang = () => localStorage.getItem(LANG_KEY) || 'hi';

  // Init on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem(LANG_KEY) || 'hi';
    setLang(saved);

    document.querySelectorAll('.lang-toggle button').forEach(btn => {
      btn.addEventListener('click', () => setLang(btn.dataset.lang));
    });
  });
})();
