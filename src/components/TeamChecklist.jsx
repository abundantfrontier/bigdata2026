import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import data from '../data/team-checklist.json';
import event from '../data/event.json';
import FileIcon from './FileIcon';
import Share from './Share';
import QrButton from './QrDialog';
import { useI18n } from '../i18n';

/**
 * The hackathon deliverables and team checklist (team-checklist.json).
 * Only leaf items are stored; a parent is checked when all its items are,
 * and checking a parent checks everything under it. Saved in this browser.
 */
const KEY = 'crbds26:team-checklist';
const EVENT = 'crbds26:team-checklist-change';

const leaves = (item) => (item.children ? item.children.flatMap(leaves) : [item.id]);
const ALL = data.items.flatMap(leaves);

function useDone() {
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const [done, setDone] = useState(read);
  useEffect(() => {
    // Keep the copies on screen (and in other tabs) in step.
    const sync = () => setDone(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);
  const save = (next) => {
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
    setDone(next);
    window.dispatchEvent(new Event(EVENT));
  };
  return [done, save];
}

const LINKS = { GitHub: 'https://github.com/', 'Hugging Face': 'https://huggingface.co/' };
const LINK_RE = new RegExp(`(${Object.keys(LINKS).join('|')})`, 'g');

/** Text with "GitHub" and "Hugging Face" turned into links. */
function Linked({ text }) {
  return text.split(LINK_RE).map((part, i) => (LINKS[part]
    ? <a key={i} href={LINKS[part]} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>{part}</a>
    : part));
}

function Item({ item, done, set }) {
  const ids = leaves(item);
  const n = ids.filter((id) => done[id]).length;
  const checked = n === ids.length;
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = n > 0 && !checked; }, [n, checked]);
  return (
    <li className={item.highlight ? 'tc-highlight' : undefined}>
      <label>
        <input ref={ref} type="checkbox" checked={checked}
          onChange={(e) => set(Object.fromEntries(ids.map((id) => [id, e.target.checked])))} />
        <span>
          <span className="tc-title">{item.url
            ? <a href={item.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>{item.title}</a>
            : <Linked text={item.title} />}</span>
          {item.desc && <span className="tc-desc"><Linked text={item.desc} /></span>}
        </span>
      </label>
      {item.qr && item.url && <div className="tc-qr"><QrButton link={item.url} image={item.qrImage} title={item.title} /></div>}
      {item.children && (
        <ul>{item.children.map((c) => <Item key={c.id} item={c} done={done} set={set} />)}</ul>
      )}
    </li>
  );
}

export function ChecklistItems() {
  const { t, td } = useI18n();
  const d = td('team-checklist', data);
  const [done, save] = useDone();
  const set = (changes) => save({ ...done, ...changes });
  const count = ALL.filter((id) => done[id]).length;
  return (
    <div className="team-checklist">
      <Progress count={count} />
      <ul className="tc-list">{d.items.map((i) => <Item key={i.id} item={i} done={done} set={set} />)}</ul>
      {count > 0 && (
        <button type="button" className="share-btn" style={{ marginTop: '0.75rem' }} onClick={() => save({})}>{t('checklist.clear')}</button>
      )}
    </div>
  );
}

function Progress({ count }) {
  const { t } = useI18n();
  return (
    <div className="tc-progress">
      <div className="tc-bar" aria-hidden="true"><span style={{ width: `${(count / ALL.length) * 100}%` }} /></div>
      <p aria-live="polite">{t('checklist.progress', { done: count, total: ALL.length })}</p>
    </div>
  );
}

function Reminder() {
  const { td } = useI18n();
  const r = td('team-checklist', data).reminder;
  if (!r) return null;
  return (
    <div className="tc-reminder" role="note">
      <p><strong>{r.text}</strong></p>
      <a className="btn primary" href={r.url} target="_blank" rel="noopener noreferrer">{r.button}</a>
    </div>
  );
}

/** A card for the Survey page and Friday's materials. */
export default function TeamChecklistCard({ due, action, reminder = true }) {
  const { t, td } = useI18n();
  const d = td('team-checklist', data);
  const [done] = useDone();
  const [open, setOpen] = useState(false);
  const count = ALL.filter((id) => done[id]).length;
  return (
    <article className={`card file-card team-checklist-card${action ? ' action-card' : ''}`}>
      <div className="file-head">
        <FileIcon kind="doc" label={t('checklist.kind')} />
        {due && <span className="due-tag">{due}</span>}
      </div>
      <h3><Link to="/checklist">{d.title}</Link></h3>
      {reminder && <Reminder />}
      <p className="file-meta">{d.intro}</p>
      {!open && <Progress count={count} />}
      <details className="howto" onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary className="share-btn">{t('checklist.open')}</summary>
        <div className="howto-body"><ChecklistItems /></div>
      </details>
      <Share compact={action} url={`${event.siteUrl}#/checklist`} title={d.title} />
    </article>
  );
}

/** Full page: #/checklist */
export function ChecklistPage() {
  const { t, td } = useI18n();
  const d = td('team-checklist', data);
  return (
    <>
      <span className="eyebrow">{t('checklist.kind')}</span>
      <h1>{d.title}</h1>
      <Reminder />
      <p>{d.intro}</p>
      <ChecklistItems />
      <Share url={`${event.siteUrl}#/checklist`} title={d.title} />
    </>
  );
}

/** A banner that points to the checklist page, with the reader's progress. */
export function ChecklistBanner() {
  const { t, td } = useI18n();
  const d = td('team-checklist', data);
  const [done] = useDone();
  const count = ALL.filter((id) => done[id]).length;
  return (
    <aside className="checklist-banner" aria-labelledby="checklist-banner-h">
      <div className="checklist-banner-text">
        <span className="due-tag">{t('checklist.bannerDue')}</span>
        <h2 id="checklist-banner-h"><Link to="/checklist">{d.title}</Link></h2>
        <p>{t('checklist.bannerText')}</p>
        <Progress count={count} />
      </div>
      <Link className="btn primary checklist-banner-btn" to="/checklist">{t('checklist.bannerButton')}</Link>
    </aside>
  );
}
