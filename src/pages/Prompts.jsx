import { Fragment, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import day1 from '../content/day1-prompts.md?raw';
import day2 from '../content/day2-prompts.md?raw';
import day3 from '../content/day3-prompts.md?raw';
import { useI18n } from '../i18n';
import Share from '../components/Share';

/** Coding assistant challenge handouts, by day. Add a file here for each new day. */
const HANDOUTS = { 1: day1, 2: day2, 3: day3 };

/** Small Markdown reader for the handouts: headings, paragraphs, fenced code, tables, numbered lists, **bold**, `code`. */
function parse(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let para = [];
  const flush = () => {
    if (para.length) blocks.push({ type: 'p', lines: para });
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = line.match(/^```(\w*)/);
    if (fence) {
      flush();
      const code = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i]);
      blocks.push({ type: 'code', lang: fence[1] || 'text', text: code.join('\n') });
      continue;
    }
    const h = line.match(/^(#{1,3}) (.*)/);
    if (h) {
      flush();
      blocks.push({ type: `h${h[1].length}`, text: h[2] });
      continue;
    }
    if (line.startsWith('|')) {
      flush();
      const rows = [];
      for (; i < lines.length && lines[i].startsWith('|'); i++) rows.push(lines[i]);
      i--;
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const align = cells(rows[1] || '').map((c) => (/^-*:$/.test(c) ? 'right' : undefined));
      blocks.push({ type: 'table', head: cells(rows[0]), align, rows: rows.slice(2).map(cells) });
      continue;
    }
    if (/^\d+\. /.test(line)) {
      flush();
      const items = [];
      for (; i < lines.length && /^\d+\. /.test(lines[i]); i++) items.push(lines[i].replace(/^\d+\. /, ''));
      i--;
      blocks.push({ type: 'ol', items });
      continue;
    }
    if (!line.trim()) flush();
    else para.push(line);
  }
  flush();
  return blocks;
}

function inline(text) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function CodeBlock({ lang, text }) {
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
        <span>{isPrompt ? t('prompts.prompt') : t('prompts.starter')}</span>
        <button type="button" className="share-btn" onClick={copy}>{copied ? t('prompts.copied') : t('prompts.copy')}</button>
        <span className="sr-only" aria-live="polite">{copied ? t('prompts.copied') : ''}</span>
      </figcaption>
      <pre lang="en"><code>{text}</code></pre>
    </figure>
  );
}

export default function Prompts() {
  const { day } = useParams();
  const { t } = useI18n();
  const md = HANDOUTS[day];
  if (!md) return (<><h1>{t('common.notFound')}</h1><p><Link to="/materials">{t('prompts.back')}</Link></p></>);
  const blocks = parse(md);
  const title = blocks.find((b) => b.type === 'h1')?.text || '';
  return (
    <article className="prompts">
      <p><Link to="/materials">← {t('prompts.back')}</Link></p>
      {t('materials.englishNote') && <p style={{ fontSize: '0.92rem' }}>{t('prompts.englishNote')}</p>}
      <div lang="en">
        {blocks.map((b, i) => {
          if (b.type === 'h1') return <h1 key={i}>{b.text}</h1>;
          if (b.type === 'h2') return <h2 key={i} className="prompts-part">{b.text}</h2>;
          if (b.type === 'h3') return <h3 key={i}>{b.text}</h3>;
          if (b.type === 'code') return <CodeBlock key={i} lang={b.lang} text={b.text} />;
          if (b.type === 'ol') return <ol key={i}>{b.items.map((it, j) => <li key={j}>{inline(it)}</li>)}</ol>;
          if (b.type === 'table') return (
            <div key={i} className="prompt-table">
              <table>
                <thead><tr>{b.head.map((c, j) => <th key={j} style={{ textAlign: b.align[j] }}>{inline(c)}</th>)}</tr></thead>
                <tbody>{b.rows.map((r, k) => <tr key={k}>{b.head.map((_, j) => <td key={j} style={{ textAlign: b.align[j] }}>{inline(r[j] || '')}</td>)}</tr>)}</tbody>
              </table>
            </div>
          );
          const isNote = /^\*\*(Check|Discuss)\*\*/.test(b.lines[0]);
          return (
            <p key={i} className={isNote ? `prompt-note ${b.lines[0].startsWith('**Check') ? 'check' : 'discuss'}` : undefined}>
              {b.lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l.replace(/ {2}$/, ''))}</Fragment>)}
            </p>
          );
        })}
      </div>
      <Share url={`${window.location.origin}${window.location.pathname}#/prompts/${day}`} title={title} />
    </article>
  );
}
