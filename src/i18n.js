'use strict';
// Sistema de internacionalização (i18n) do Xerife TeleDisco.
// Padrão: Chinês (zh-TW / zh-CN conforme o sistema ou escolha do usuário), com suporte a pt-BR.
const fs = require('fs');
const path = require('path');

const SUPPORTED_LOCALES = [
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'zh-CN', label: '简体中文' },
  { code: 'pt-BR', label: 'Português (BR)' },
];

const SUPPORTED_MAP = new Map(SUPPORTED_LOCALES.map((l) => [l.code.toLowerCase(), l.code]));
const LOCALES_DIR = path.join(__dirname, 'locales');
const RENDERER_LOCALES_DIR = path.join(__dirname, '..', 'renderer', 'locales');

const backendCache = new Map();
const uiCache = new Map();

function matchSupportedLocale(raw) {
  if (typeof raw !== 'string') return null;
  const s = raw.trim().replace(/_/g, '-').toLowerCase();
  if (!s) return null;
  return SUPPORTED_MAP.get(s) || null;
}

function normalizeLocale(raw) {
  if (typeof raw !== 'string') return 'zh-TW';
  const s = raw.trim().replace(/_/g, '-').toLowerCase();
  if (!s) return 'zh-TW';
  if (
    s === 'zh-tw' || s.startsWith('zh-tw-') ||
    s === 'zh-hk' || s.startsWith('zh-hk-') ||
    s === 'zh-mo' || s.startsWith('zh-mo-') ||
    s.startsWith('zh-hant')
  ) return 'zh-TW';
  if (s === 'zh' || s.startsWith('zh-')) return 'zh-CN';
  if (s === 'pt' || s.startsWith('pt-')) return 'pt-BR';
  return 'zh-TW';
}

function detectLocale(systemLocale) {
  const fromEnv = matchSupportedLocale(process.env.TELEDISCO_LANG);
  if (fromEnv) return fromEnv;
  let sys = systemLocale;
  if (!sys) {
    try { sys = Intl.DateTimeFormat().resolvedOptions().locale; } catch { sys = ''; }
  }
  return normalizeLocale(sys);
}

function loadBackendDict(loc) {
  if (backendCache.has(loc)) return backendCache.get(loc);
  try {
    const raw = fs.readFileSync(path.join(LOCALES_DIR, `${loc}.json`), 'utf8');
    const data = JSON.parse(raw);
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      backendCache.set(loc, data);
      return data;
    }
  } catch {}
  return {};
}

let currentLocale = detectLocale();

function setLocale(locale) {
  const exact = matchSupportedLocale(locale);
  currentLocale = exact || normalizeLocale(locale);
  return currentLocale;
}

function getLocale() {
  return currentLocale;
}

function t(key, params = {}) {
  const k = String(key);
  const cur = loadBackendDict(currentLocale);
  let tpl = Object.prototype.hasOwnProperty.call(cur, k) ? cur[k] : undefined;
  if (tpl === undefined && currentLocale !== 'zh-TW') {
    const tw = loadBackendDict('zh-TW');
    if (Object.prototype.hasOwnProperty.call(tw, k)) tpl = tw[k];
  }
  if (tpl === undefined && currentLocale !== 'pt-BR') {
    const pt = loadBackendDict('pt-BR');
    if (Object.prototype.hasOwnProperty.call(pt, k)) tpl = pt[k];
  }
  if (tpl === undefined) tpl = k;
  return String(tpl).replace(/\{(\w+)\}/g, (m, name) => (
    params && Object.prototype.hasOwnProperty.call(params, name) && params[name] !== undefined && params[name] !== null
      ? String(params[name])
      : m
  ));
}

function getUiMessages(locale) {
  const loc = matchSupportedLocale(locale) || normalizeLocale(locale || currentLocale);
  if (uiCache.has(loc)) return uiCache.get(loc);
  try {
    const raw = fs.readFileSync(path.join(RENDERER_LOCALES_DIR, `${loc}.json`), 'utf8');
    const data = JSON.parse(raw);
    if (data && typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length > 0) {
      uiCache.set(loc, data);
      return data;
    }
  } catch {}
  return {};
}

function getClientPayload() {
  const locale = getLocale();
  return {
    locale,
    locales: SUPPORTED_LOCALES.map((item) => ({ ...item })),
    ui: getUiMessages(locale),
  };
}

function formatDecimal(num, digits = 1) {
  const s = Number(num).toFixed(digits);
  return currentLocale === 'pt-BR' ? s.replace('.', ',') : s;
}

module.exports = {
  SUPPORTED_LOCALES,
  matchSupportedLocale,
  normalizeLocale,
  detectLocale,
  setLocale,
  getLocale,
  t,
  getUiMessages,
  getClientPayload,
  formatDecimal,
};
