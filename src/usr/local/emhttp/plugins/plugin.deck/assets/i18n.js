/* Plugin Deck uses English source messages as keys, so a missing translation falls back to English. */
(function () {
  'use strict';
  let catalogue = {};
  const element = document.getElementById('pdk-translations');
  if (element) {
    try { catalogue = JSON.parse(element.textContent) || {}; } catch (e) { /* English fallback */ }
  }
  function translate(message, values = {}) {
    const translated = Object.hasOwn(catalogue, message) && typeof catalogue[message] === 'string'
      ? catalogue[message] : message;
    return String(translated).replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g,
      (match, key) => Object.hasOwn(values, key) ? String(values[key]) : match);
  }
  window.PluginDeckI18n = { translate };
})();
