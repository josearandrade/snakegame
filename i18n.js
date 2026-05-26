(() => {
  "use strict";

  const STORAGE_KEY = "snake_language_v1";
  const DEFAULT_LANG = "pt-BR";
  const FALLBACK_LANG = "en";
  const SUPPORTED = ["pt-BR", "en", "es"];

  const state = {
    lang: DEFAULT_LANG,
    dictionaries: {},
    listeners: new Set(),
  };

  function normalizeLanguage(input) {
    const raw = String(input || "").toLowerCase();
    if (raw.startsWith("pt")) return "pt-BR";
    if (raw.startsWith("es")) return "es";
    if (raw.startsWith("en")) return "en";
    return "en";
  }

  function getSavedOrDetectedLanguage() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
    return normalizeLanguage(navigator.language || DEFAULT_LANG);
  }

  async function loadLocale(lang) {
    if (state.dictionaries[lang]) return state.dictionaries[lang];
    try {
      const res = await fetch(`locales/${lang}.json`, { cache: "no-store" });
      if (!res.ok) throw new Error(`Failed locale ${lang}`);
      const json = await res.json();
      state.dictionaries[lang] = json;
      return json;
    } catch {
      state.dictionaries[lang] = {};
      return state.dictionaries[lang];
    }
  }

  function interpolate(template, params) {
    return String(template).replace(/\{(\w+)\}/g, (_, key) => {
      return params && params[key] != null ? String(params[key]) : `{${key}}`;
    });
  }

  function t(key, params) {
    const current = state.dictionaries[state.lang] || {};
    const fallback = state.dictionaries[FALLBACK_LANG] || {};
    const base = current[key] ?? fallback[key] ?? key;
    return interpolate(base, params);
  }

  function applyTranslations(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (!key) return;
      el.textContent = t(key);
    });
  }

  function notify() {
    state.listeners.forEach((fn) => fn(state.lang));
  }

  async function setLanguage(lang) {
    const next = SUPPORTED.includes(lang) ? lang : normalizeLanguage(lang);
    state.lang = next;
    localStorage.setItem(STORAGE_KEY, next);
    await Promise.all([loadLocale(next), loadLocale(FALLBACK_LANG)]);
    applyTranslations();
    notify();
  }

  function onChange(listener) {
    state.listeners.add(listener);
    return () => state.listeners.delete(listener);
  }

  async function init() {
    const initial = getSavedOrDetectedLanguage();
    state.lang = initial;
    await Promise.all([loadLocale(initial), loadLocale(FALLBACK_LANG), loadLocale(DEFAULT_LANG)]);
    applyTranslations();
    notify();
  }

  window.i18n = {
    init,
    t,
    setLanguage,
    onChange,
    getLanguage: () => state.lang,
    applyTranslations,
    DEFAULT_LANG,
  };
})();