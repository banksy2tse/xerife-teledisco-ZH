// Renderer i18n helper (CSP/sandbox safe: loads dictionaries via window.api IPC only)

const DEFAULT_LOCALES = [
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'zh-CN', label: '简体中文' },
  { code: 'pt-BR', label: 'Português (BR)' },
];

let currentLocale = 'zh-TW';
let availableLocales = DEFAULT_LOCALES.slice();
let messages = {};
const cacheByLocale = Object.create(null);
let initialized = false;
const boundSelectors = new Set();
const changeListeners = new Set();

function unwrapPayload(res) {
  if (!res || typeof res !== 'object') return null;
  if ('ok' in res) return res.ok && res.data && typeof res.data === 'object' ? res.data : null;
  return res;
}

function lookupRaw(key) {
  if (!key) return undefined;
  if (Object.prototype.hasOwnProperty.call(messages, key)) return messages[key];
  const fallback = cacheByLocale['zh-TW'];
  if (fallback && Object.prototype.hasOwnProperty.call(fallback, key)) return fallback[key];
  return undefined;
}

export function hasKey(key) {
  return typeof lookupRaw(key) === 'string';
}

export function t(key, params) {
  const raw = lookupRaw(key);
  if (typeof raw !== 'string') return key;
  if (!params || typeof params !== 'object') return raw;
  return raw.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => (
    Object.prototype.hasOwnProperty.call(params, name) && params[name] !== undefined && params[name] !== null
      ? String(params[name])
      : match
  ));
}

export function getLocale() {
  return currentLocale;
}

export function getLocales() {
  return availableLocales.slice();
}

export function getLocaleLabel(code = currentLocale) {
  const found = availableLocales.find((item) => item.code === code);
  return found ? found.label : code;
}

export function isI18nReady() {
  return initialized;
}

export function onLocaleChange(fn) {
  if (typeof fn === 'function') changeListeners.add(fn);
  return () => changeListeners.delete(fn);
}

export function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const formatted = (bytes / (1024 ** i)).toFixed(i ? 1 : 0);
  const localized = currentLocale === 'pt-BR' ? formatted.replace('.', ',') : formatted;
  return `${localized} ${units[i]}`;
}

export function formatNumber(value) {
  const n = Number(value || 0);
  try {
    return n.toLocaleString(currentLocale);
  } catch {
    return String(n);
  }
}

export function formatDateTime(timestamp) {
  if (!timestamp) return '';
  try {
    return new Date(timestamp).toLocaleString(currentLocale, { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}

export function syncLanguageSelectors() {
  for (const sel of boundSelectors) {
    if (!sel) continue;
    const sig = availableLocales.map((x) => `${x.code}:${x.label}`).join('|');
    if (sel.dataset.localesSig !== sig) {
      sel.textContent = '';
      for (const item of availableLocales) {
        const opt = document.createElement('option');
        opt.value = item.code;
        opt.textContent = item.label;
        sel.appendChild(opt);
      }
      sel.dataset.localesSig = sig;
    }
    if (sel.value !== currentLocale) sel.value = currentLocale;
  }
}

export function applyTranslations(root = document) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = currentLocale;
  if (hasKey('app.title')) document.title = t('app.title');

  const scope = root || document;
  for (const el of scope.querySelectorAll('[data-i18n]')) {
    const key = el.getAttribute('data-i18n');
    if (hasKey(key)) el.textContent = t(key);
  }
  for (const el of scope.querySelectorAll('[data-i18n-html]')) {
    const key = el.getAttribute('data-i18n-html');
    if (hasKey(key)) el.innerHTML = t(key);
  }
  for (const el of scope.querySelectorAll('[data-i18n-placeholder]')) {
    const key = el.getAttribute('data-i18n-placeholder');
    if (hasKey(key)) el.setAttribute('placeholder', t(key));
  }
  for (const el of scope.querySelectorAll('[data-i18n-title]')) {
    const key = el.getAttribute('data-i18n-title');
    if (hasKey(key)) el.setAttribute('title', t(key));
  }
  for (const el of scope.querySelectorAll('[data-i18n-alt]')) {
    const key = el.getAttribute('data-i18n-alt');
    if (hasKey(key)) el.setAttribute('alt', t(key));
  }
  for (const el of scope.querySelectorAll('[data-i18n-aria-label]')) {
    const key = el.getAttribute('data-i18n-aria-label');
    if (hasKey(key)) el.setAttribute('aria-label', t(key));
  }

  syncLanguageSelectors();
}

function applyPayload(rawPayload, notify = false) {
  const payload = unwrapPayload(rawPayload);
  if (!payload) return false;
  if (Array.isArray(payload.locales) && payload.locales.length) {
    availableLocales = payload.locales
      .filter((x) => x && typeof x.code === 'string')
      .map((x) => ({ code: x.code, label: x.label || x.code }));
  }
  if (typeof payload.locale === 'string' && payload.locale) {
    currentLocale = payload.locale;
  }
  if (payload.ui && typeof payload.ui === 'object') {
    messages = payload.ui;
    if (Object.keys(payload.ui).length > 0) {
      cacheByLocale[currentLocale] = payload.ui;
    }
  }
  applyTranslations(document);
  if (notify) {
    for (const fn of changeListeners) {
      try { fn(currentLocale); } catch {}
    }
  }
  return true;
}

export async function initI18n(api) {
  try {
    if (api && typeof api.obterIdioma === 'function') {
      const payload = await api.obterIdioma();
      applyPayload(payload, false);
    } else {
      applyTranslations(document);
    }
  } catch {
    applyTranslations(document);
  } finally {
    initialized = true;
  }
  return { locale: currentLocale, locales: getLocales(), ui: messages };
}

export async function setLocale(api, code) {
  if (!code) return null;
  if (api && typeof api.definirIdioma === 'function') {
    const payload = await api.definirIdioma(code);
    if (applyPayload(payload, true)) {
      return { locale: currentLocale, locales: getLocales(), label: getLocaleLabel(currentLocale) };
    }
  }
  return null;
}

export async function syncLocaleFromBackend(api) {
  if (!api || typeof api.obterIdioma !== 'function') return false;
  try {
    const payload = await api.obterIdioma();
    return applyPayload(payload, true);
  } catch {
    return false;
  }
}

export function bindLanguageSelectors(elements, onSelect) {
  for (const el of elements) {
    if (!el || boundSelectors.has(el)) continue;
    boundSelectors.add(el);
    el.addEventListener('change', async () => {
      const next = el.value;
      if (!next || next === currentLocale) return;
      for (const s of boundSelectors) s.disabled = true;
      try {
        if (typeof onSelect === 'function') await onSelect(next);
      } finally {
        for (const s of boundSelectors) {
          s.disabled = false;
          s.value = currentLocale;
        }
      }
    });
  }
  syncLanguageSelectors();
}
