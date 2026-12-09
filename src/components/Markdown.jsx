import { Fragment, useState } from 'react';
import { useI18n } from '../i18n';

/**
 * Small Markdown reader for handouts and guides: headings, paragraphs, fenced code,
 * tables, bulleted/numbered/checkbox lists, block quotes, rules, **bold**, *italic*,
 * `code`, [links](url), and the backslash escapes and &#NN; entities Google Drive exports.
 */
export function parse(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let para = [];
  const flush = () => {
    if (para.length) blocks.push({ type: 'p', lines: para });
    para = [];
  };
  const listRe = /^(\s*)([-*+]|\d+\.) (.*)/;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = line.match(/^```(\w*)/);
    if (fence) {
      flush();
      const code = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i]);
      blocks.push({ type: 'code', lang: fence[1], text: code.join('\n') });
      continue;
    }
    // A Drive embed (e.g. a diagram) that did not export: skip its placeholder.
    if (/^(&#91;|\\?\[)embedded content:/.test(line)) { flush(); continue; }
    // ![alt](src "caption"): the optional caption shows under the picture.
    const img = line.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)\s*$/);
    if (img) { flush(); blocks.push({ type: 'img', alt: img[1], src: img[2], caption: img[3] }); continue; }
    const h = line.match(/^(#{1,6}) (.*)/);
    if (h) {
      flush();
      blocks.push({ type: `h${Math.min(h[1].length, 3)}`, text: h[2] });
      continue;
    }
    if (/^(---+|\*\*\*+)\s*$/.test(line)) { flush(); blocks.push({ type: 'hr' }); continue; }
    if (line.startsWith('|')) {
      flush();
      const rows = [];
      for (; i < lines.length && lines[i].startsWith('|'); i++) rows.push(lines[i]);
      i--;
      // Split on pipes that are not escaped as \|.
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
      const align = cells(rows[1] || '').map((c) => (/^-*:$/.test(c) ? 'right' : undefined));
      blocks.push({ type: 'table', head: cells(rows[0]), align, rows: rows.slice(2).map(cells) });
      continue;
    }
    if (line.startsWith('>')) {
      flush();
      const quote = [];
      for (; i < lines.length && lines[i].startsWith('>'); i++) quote.push(lines[i].replace(/^> ?/, ''));
      i--;
      blocks.push({ type: 'quote', lines: quote });
      continue;
    }
    if (listRe.test(line) && !(para.length && /^\s/.test(line))) {
      flush();
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      for (; i < lines.length; i++) {
        const m = lines[i].match(listRe);
        if (m && /^\d+\.$/.test(m[2]) === ordered && !m[1]) {
          const box = m[3].match(/^\[( |x|X)\] (.*)/);
          items.push(box ? { text: box[2], checked: box[1] !== ' ' } : { text: m[3] });
        } else if (items.length && lines[i].trim() && /^\s+/.test(lines[i])) {
          items[items.length - 1].text += ' ' + lines[i].trim().replace(/^[-*+] /, '');
        } else break;
      }
      i--;
      blocks.push({ type: ordered ? 'ol' : 'ul', items, start: ordered ? parseInt(line, 10) || 1 : undefined });
      continue;
    }
    if (!line.trim()) flush();
    else para.push(line);
  }
  flush();
  return blocks;
}

function unescape(s) {
  return s
    .replace(/\\([\\`*_{}[\]()#+\-.!|<>~])/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

/** Inline Markdown: code spans first (kept literal), then links, bold, italic. */
export function inline(text, keyBase = '') {
  const out = [];
  const re = /(`[^`]+`)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?![*\w])|(?<![\w\\])_(?!\s)(.+?)(?<!\s)_(?!\w)/g;
  let last = 0;
  let m;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(<Fragment key={`${keyBase}t${k++}`}>{unescape(text.slice(last, m.index))}</Fragment>);
    const key = `${keyBase}m${k++}`;
    if (m[1]) out.push(<code key={key}>{m[1].slice(1, -1).replace(/\\([_|<>[\]])/g, '$1')}</code>);
    else if (m[2]) {
      const safe = /^https?:\/\//.test(m[3]);
      out.push(safe ? <a key={key} href={m[3]}>{inline(m[2], key)}</a> : <Fragment key={key}>{inline(m[2], key)}</Fragment>);
    } else if (m[4]) out.push(<strong key={key}>{inline(m[4], key)}</strong>);
    else out.push(<em key={key}>{inline(m[5] || m[6], key)}</em>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(<Fragment key={`${keyBase}t${k++}`}>{unescape(text.slice(last))}</Fragment>);
  return out;
}

function CodeBlock({ lang, text, label }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const isPrompt = lang === 'text';
  async function copy() {
    try { await navigator.clipboard.writeText(text); } catch { /* ignore */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <figure className={`prompt-block ${isPrompt ? 'is-prompt' : 'is-code'}`}>
      <figcaption>
        <span>{label}</span>
        <button type="button" className="share-btn" onClick={copy}>{copied ? t('prompts.copied') : t('prompts.copy')}</button>
        <span className="sr-only" aria-live="polite">{copied ? t('prompts.copied') : ''}</span>
      </figcaption>
      <pre lang="en"><code>{text}</code></pre>
    </figure>
  );
}

/**
 * Render parsed blocks. `codeLabel(lang)` names each code block's caption.
 * `notes` turns paragraphs that start with **Check** / **Discuss** into callouts.
 */
export function Blocks({ blocks, codeLabel, notes = false }) {
  return blocks.map((b, i) => {
    if (b.type === 'h1') return <h1 key={i}>{inline(b.text)}</h1>;
    if (b.type === 'h2') return <h2 key={i} className="prompts-part">{inline(b.text)}</h2>;
    if (b.type === 'h3') return <h3 key={i}>{inline(b.text)}</h3>;
    if (b.type === 'hr') return <hr key={i} className="doc-rule" />;
    if (b.type === 'img') {
      // Site-relative paths (e.g. materials/day3/x.png) resolve against the site's base URL.
      const src = /^https?:\/\//.test(b.src) ? b.src : `${import.meta.env.BASE_URL}${b.src.replace(/^\//, '')}`;
      return (
        <figure key={i} className="doc-figure">
          <a className="doc-img" href={src}><img src={src} alt={b.alt} loading="lazy" /></a>
          {b.caption && <figcaption>{inline(b.caption)}</figcaption>}
        </figure>
      );
    }
    if (b.type === 'code') return <CodeBlock key={i} lang={b.lang} text={b.text} label={codeLabel(b.lang)} />;
    if (b.type === 'ol') return <ol key={i} start={b.start > 1 ? b.start : undefined}>{b.items.map((it, j) => <li key={j}>{inline(it.text)}</li>)}</ol>;
    if (b.type === 'ul') {
      const boxes = b.items.some((it) => it.checked !== undefined);
      return (
        <ul key={i} className={boxes ? 'doc-checklist' : undefined}>
          {b.items.map((it, j) => (
            <li key={j}>
              {it.checked !== undefined && <span className="doc-box" aria-hidden="true">{it.checked ? '☑' : '☐'}</span>}
              {inline(it.text)}
            </li>
          ))}
        </ul>
      );
    }
    if (b.type === 'quote') return (
      <blockquote key={i} className="prompt-note">
        {b.lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l.replace(/ {2}$/, ''))}</Fragment>)}
      </blockquote>
    );
    if (b.type === 'table') return (
      <div key={i} className="prompt-table">
        <table>
          <thead><tr>{b.head.map((c, j) => <th key={j} style={{ textAlign: b.align[j] }}>{inline(c)}</th>)}</tr></thead>
          <tbody>{b.rows.map((r, k) => <tr key={k}>{b.head.map((_, j) => <td key={j} style={{ textAlign: b.align[j] }}>{inline(r[j] || '')}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
    const note = notes && b.lines[0].match(/^\*\*(Check|Discuss)\*\*/);
    return (
      <p key={i} className={note ? `prompt-note ${note[1] === 'Check' ? 'check' : 'discuss'}` : undefined}>
        {b.lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l.replace(/ {2}$/, ''))}</Fragment>)}
      </p>
    );
  });
}
