import { createContext, Fragment, useContext, useEffect, useMemo, useState } from 'react';
import en from './en.json';
import es from './es.json';
import mek from './mek.json';
import pt from './pt.json';
import fr from './fr.json';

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
    return { lang, setLang, info, locale: info.locale, t, tx, tc, st };
  }, [lang, info]);

  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export const useI18n = () => useContext(I18n);
