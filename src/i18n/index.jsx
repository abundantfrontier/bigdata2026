import { createContext, Fragment, useContext, useEffect, useMemo, useState } from 'react';
import en from './en.json';
import es from './es.json';
import mek from './mek.json';
import pt from './pt.json';
import fr from './fr.json';

/** Translations of whole data files: data/<lang>/<name>.json, same shape as src/data. */
const DATA = import.meta.glob('./data/*/*.json', { eager: true, import: 'default' });
const dataFor = (lang, name) => DATA[`./data/${lang}/${name}.json`];
/** Translated Markdown pages: src/content/<lang>/<name>.md. Code blocks stay as in English. */
const MD = import.meta.glob('../content/*/*.md', { eager: true, query: '?raw', import: 'default' });

// Values that must always come from the English file.
const FIXED = new Set(['id', 'url', 'file', 'pdf', 'page', 'form', 'assets', 'theme', 'googleFormUrl', 'source',
  'session', 'icon', 'qr', 'qrImage', 'capstone', 'group', 'order', 'day', 'pages', 'key', 'role', 'code', 'highlight',
  'checklist', 'pitchPage', 'teamSize', 'languages', 'hashtags', 'deliverables', 'teamMembers', 'proposers']);
const matchKey = (o) => (o && typeof o === 'object'
  ? o.id ?? o.key ?? o.file ?? o.url ?? o.page ?? o.form ?? (o.checklist ? 'checklist' : undefined) : undefined);

/** The English data with translated text laid over it. Structure, links and ids stay English. */
function overlay(en, tr) {
  if (tr == null) return en;
  if (typeof en === 'string') return typeof tr === 'string' && tr ? tr : en;
  if (Array.isArray(en)) {
    if (!Array.isArray(tr)) return en;
    const byKey = new Map(tr.map((x) => [matchKey(x), x]).filter(([k]) => k !== undefined));
    if (en.every((x) => typeof x === 'string')) return tr.length === en.length ? en.map((x, i) => overlay(x, tr[i])) : en;
    return en.map((x, i) => {
      const k = matchKey(x);
      return overlay(x, k !== undefined ? byKey.get(k) : tr[i]);
    });
  }
  if (en && typeof en === 'object') {
    if (typeof tr !== 'object') return en;
    const out = {};
    for (const [k, v] of Object.entries(en)) out[k] = FIXED.has(k) ? v : overlay(v, tr[k]);
    return out;
  }
  return en;
}

/**
 * Site languages. English is the default.
 * - ui:      interface text, by key (falls back to English)
 * - content: translations of the data files (falls back to the English data)
 */
export const LANGS = [
  { code: 'en', label: 'English', html: 'en', locale: 'en-US' },
  { code: 'es', label: 'Español', html: 'es', locale: 'es-CR' },
  { code: 'mek', label: 'Mekatelyu', html: 'jam', locale: 'en-US', draft: true },
  { code: 'pt', label: 'Português', html: 'pt', locale: 'pt-BR' },
  { code: 'fr', label: 'Français', html: 'fr', locale: 'fr-FR' },
];
const DICTS = { en, es, mek, pt, fr };
const KEY = 'crbds26:lang';

function lookup(obj, path) {
  let o = obj;
  for (const k of path.split('.')) {
    if (o == null) return undefined;
    o = o[k];
  }
  return o;
}

function fill(str, vars) {
  return vars ? str.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m)) : str;
}

function initialLang() {
  const hashQuery = window.location.hash.split('?')[1] || '';
  const fromUrl = new URLSearchParams(hashQuery).get('lang') || new URLSearchParams(window.location.search).get('lang');
  if (fromUrl && DICTS[fromUrl]) return fromUrl;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && DICTS[saved]) return saved;
  } catch { /* private mode */ }
  return 'en';
}

const I18n = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(initialLang);
  const info = LANGS.find((l) => l.code === lang) || LANGS[0];

  useEffect(() => {
    document.documentElement.lang = info.html;
    try { localStorage.setItem(KEY, lang); } catch { /* private mode */ }
  }, [lang, info.html]);

  const value = useMemo(() => {
    const d = DICTS[lang];
    /** Interface text. */
    const t = (key, vars) => {
      const v = lookup(d.ui, key) ?? lookup(en.ui, key);
      return typeof v === 'string' ? fill(v, vars) : key;
    };
    /** Interface text with React nodes in {placeholders}, e.g. links. */
    const tx = (key, nodes) =>
      t(key).split(/(\{\w+\})/).map((part, i) => {
        const m = part.match(/^\{(\w+)\}$/);
        return <Fragment key={i}>{m && nodes[m[1]] !== undefined ? nodes[m[1]] : part}</Fragment>;
      });
    /** Translated content, or the English value from the data files. */
    const tc = (path, fallback) => {
      if (lang === 'en') return fallback;
      const v = lookup(d.content, path);
      return v === undefined || v === '' ? fallback : v;
    };
    /** Title of a schedule session. Spanish uses the official agenda titles. */
    const st = (s) => {
      if (s.type === 'break') return tc(`breaks.${s.title}`, s.title);
      if (lang === 'es' && s.titleEs) return s.titleEs;
      return tc(`sessions.${s.id}`, s.title);
    };
    /** A data file in the current language, e.g. td('projects', projectsJson). */
    const td = (name, enData) => (lang === 'en' ? enData : overlay(enData, dataFor(lang, name)));
    /** "A, B and C" in the current language. */
    const list = (items) => {
      try { return new Intl.ListFormat(info.locale, { type: 'conjunction' }).format(items); } catch { return items.join(', '); }
    };
    /** A Markdown page in the current language: { text, lang } (falls back to English). */
    const md = (name, enText) => {
      const v = lang === 'en' ? undefined : MD[`../content/${lang}/${name}.md`];
      return v ? { text: v, lang: info.html } : { text: enText, lang: 'en' };
    };
    /** The event's dates, e.g. "December 7–11, 2026", in the current language. */
    const dates = (start, end, fallback) => {
      try {
        const d = (s) => new Date(`${s}T12:00:00`);
        return new Intl.DateTimeFormat(info.locale, { year: 'numeric', month: 'long', day: 'numeric' }).formatRange(d(start), d(end));
      } catch { return fallback; }
    };
    return { lang, setLang, info, locale: info.locale, t, tx, tc, st, td, list, md, dates };
  }, [lang, info]);

  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export const useI18n = () => useContext(I18n);
