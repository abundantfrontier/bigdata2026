import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import event from '../data/event.json';
import schedule from '../data/schedule.json';
import materials from '../data/materials.json';
import { Caption } from '../components/Layout';
import { useI18n } from '../i18n';
import { formatWeekday, getStatus } from '../lib/time';
import FileIcon, { fileKind } from '../components/FileIcon';
import Share from '../components/Share';
import QrButton from '../components/QrDialog';
import TeamChecklistCard from '../components/TeamChecklist';
import survey from '../data/survey.json';
import { Blocks, parse } from '../components/Markdown';
import qwenClone from '../content/howto-qwen-clone.md?raw';

/** Step-by-step instructions a link card can open with 'howto' in materials.json. */
const HOWTOS = { 'qwen-clone': qwenClone };

/**
 * Materials, laid out to be found quickly:
 *  - search and type filters, and a jump bar;
 *  - a Capstone hackathon section (capstone: "action" | "reference" in
 *    materials.json): to-dos first, then reference;
 *  - one section per day, today and later open, past days collapsed, grouped
 *    by schedule session;
 *  - other files from the shared Drive folder (Apps Script backend,
 *    action=materials), collapsed at the bottom. Files already on the site
 *    and private data files are never listed.
 */
const PRIVATE_NAME = /survey|participant|respuesta|encuesta|roster|attendee|registration|inscrip|account information/i;
const SPREADSHEET = /spreadsheet|sheet|excel|csv/i;
const isPrivate = (f) => PRIVATE_NAME.test(`${f.name || ''} ${f.title || ''}`) || SPREADSHEET.test(f.mimeType || '') || /\.(xlsx?|csv|tsv|ods)$/i.test(f.name || '');

/** The six types people filter by. */
const TYPES = ['slides', 'guide', 'notebook', 'form', 'link', 'checklist'];
const TYPE_ICON = { slides: 'slides', guide: 'doc', notebook: 'notebook', form: 'form', link: 'link', checklist: 'doc' };

function typeOf(m) {
  if (m.checklist) return 'checklist';
  if (m.form) return 'form';
  if (m.page) return 'guide';
  if (m.file?.endsWith('.ipynb')) return 'notebook';
  if (m.file) return 'slides';
  if (m.url) return m.icon === 'slides' ? 'slides' : 'link';
  return 'link';
}

function driveType(f) {
  const k = fileKind(f.mimeType, f.name);
  if (k === 'pdf' || k === 'slides') return 'slides';
  if (k === 'notebook') return 'notebook';
  if (/form/.test(f.mimeType || '')) return 'form';
  return 'guide';
}

/** "Capstone_Project_Clusters.pdf" -> "Capstone Project Clusters" */
const readable = (name = '') => name.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();

const text = (m) => `${m.title} ${m.meta || ''} ${m.kind || ''}`.toLowerCase();
const DAY_BY_FOLDER = (folder = '') => Number((folder.match(/^Day(\d)/) || [])[1]) || 0;

export default function Materials() {
  const { t, tx, locale } = useI18n();
  const [params] = useSearchParams();
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [state, setState] = useState(event.appsScriptUrl ? 'loading' : 'off');
  const [files, setFiles] = useState([]);

  const status = getStatus();
  const todayN = status.state === 'day' ? status.day.day : status.state === 'between' ? status.day?.day : 0;
  // Past days start collapsed; before or after the week everything is open.
  const [open, setOpen] = useState(() => Object.fromEntries(schedule.days.map((d) => [d.day, !todayN || d.day >= todayN])));

  useEffect(() => {
    if (!event.appsScriptUrl) return;
    fetch(`${event.appsScriptUrl}?action=materials`)
      .then((r) => r.json())
      .then((d) => {
        if (!d.ok) throw new Error(d.error);
        const hosted = new Set(materials.decks.flatMap((m) => [].concat(m.source || [])));
        const seen = new Set();
        setFiles((d.files || []).filter((f) => {
          const name = readable(f.title || f.name);
          if (isPrivate(f) || hosted.has(f.title) || hosted.has(name) || String(f.folder || '').toLowerCase().split('/').includes('old')) return false;
          if (seen.has(name.toLowerCase())) return false;
          seen.add(name.toLowerCase());
          return true;
        }));
        setState('ok');
      })
      .catch(() => setState('error'));
  }, []);

  // ?session=D4-S2 (from the Schedule) or ?section=capstone: open and scroll there.
  useEffect(() => {
    const session = params.get('session');
    const section = params.get('section');
    if (!session && !section) return;
    const day = session ? Number(session.match(/^D(\d)/)?.[1]) : 0;
    if (day) setOpen((o) => ({ ...o, [day]: true }));
    // Wait for the day to open before scrolling.
    const id = setTimeout(() => {
      const el = (session && document.getElementById(`mat-${session}`)) || document.getElementById(section === 'capstone' || session ? 'capstone' : section);
      el?.scrollIntoView({ block: 'start' });
    }, 80);
    return () => clearTimeout(id);
  }, [params]);

  const filtering = !!(q.trim() || type);
  const match = (m, ty) => (!type || ty === type) && (!q.trim() || q.toLowerCase().trim().split(/\s+/).every((w) => text(m).includes(w)));

  const decks = materials.decks.filter((m) => match(m, typeOf(m)));
  const capstone = decks.filter((m) => m.capstone);
  const actions = capstone.filter((m) => m.capstone === 'action').sort((a, b) => (a.order || 0) - (b.order || 0));
  const refs = capstone.filter((m) => m.capstone === 'reference');
  const driveFiles = files.filter((f) => match({ title: readable(f.title || f.name), meta: f.folder }, driveType(f)));
  const nothing = filtering && !decks.length && !driveFiles.length;

  const jump = (id, day) => {
    if (day) setOpen((o) => ({ ...o, [day]: true }));
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 50);
  };

  return (
    <>
      <h1>{t('materials.title')}</h1>
      <Caption>{t('materials.caption')}</Caption>
      {t('materials.englishNote') && <p style={{ fontSize: '0.92rem' }}>{t('materials.englishNote')}</p>}

      <div className="mat-tools">
        <div className="mat-search">
          <label className="sr-only" htmlFor="mat-q">{t('materials.search')}</label>
          <input id="mat-q" type="search" className="text-input" placeholder={t('materials.search')} value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
        </div>
        <div className="mat-chips" role="group" aria-label={t('materials.filterLabel')}>
          <button type="button" className="filter-chip" aria-pressed={!type} onClick={() => setType('')}>{t('materials.filterAll')}</button>
          {TYPES.map((ty) => (
            <button key={ty} type="button" className="filter-chip" aria-pressed={type === ty} onClick={() => setType(type === ty ? '' : ty)}>{t(`materials.kinds.${ty}`)}</button>
          ))}
        </div>
        {!filtering && (
          <nav className="mat-jump" aria-label={t('materials.jumpTo')}>
            <button type="button" onClick={() => jump('capstone')} className="jump-capstone">{t('materials.capstoneShort')}</button>
            {schedule.days.map((d) => (
              <button key={d.day} type="button" aria-current={d.day === todayN ? 'date' : undefined} onClick={() => jump(`mat-day-${d.day}`, d.day)}>
                {formatWeekday(d.date, locale).slice(0, 3)}
              </button>
            ))}
            {state === 'ok' && files.length > 0 && <button type="button" onClick={() => jump('mat-folder')}>{t('materials.folderShort')}</button>}
          </nav>
        )}
      </div>

      <div aria-live="polite" className="sr-only">{filtering ? t('materials.results', { n: decks.length + driveFiles.length }) : ''}</div>
      {nothing && <p className="mat-empty">{t('materials.noMatches')} <button type="button" className="share-btn" onClick={() => { setQ(''); setType(''); }}>{t('materials.clearFilters')}</button></p>}

      {(actions.length > 0 || refs.length > 0) && (
        <section id="capstone" className="capstone-block" aria-labelledby="capstone-h">
          <div className="section-head"><span className="eyebrow">{t('materials.capstoneEyebrow')}</span><h2 id="capstone-h">{t('materials.capstoneHeading')}</h2></div>
          {actions.length > 0 && (
            <>
              <h3 className="mat-subhead action">{t('materials.actionHeading')}</h3>
              <div className="grid action-grid">{actions.map((m) => <Card key={m.title} m={m} />)}</div>
            </>
          )}
          {['pitches', 'planning', 'tools'].map((g) => {
            const list = refs.filter((m) => (m.group || 'planning') === g);
            return list.length > 0 && (
              <div key={g}>
                <h3 className="mat-subhead">{t(`materials.groups.${g}`)}</h3>
                <div className="grid">{list.map((m) => <Card key={m.title} m={m} />)}</div>
              </div>
            );
          })}
        </section>
      )}

      {schedule.days.map((day) => {
        const all = materials.decks.filter((m) => m.day === day.day);
        const items = decks.filter((m) => m.day === day.day && !m.capstone);
        const movedToCapstone = all.some((m) => m.capstone);
        if (filtering && !items.length) return null;
        if (!all.length) return null;
        const isOpen = filtering || open[day.day];
        const bySession = day.sessions.map((s) => ({ s, list: items.filter((m) => m.session === s.id) })).filter((g) => g.list.length);
        const rest = items.filter((m) => !m.session || !day.sessions.some((s) => s.id === m.session));
        return (
          <section key={day.day} id={`mat-day-${day.day}`} className="day-block mat-day" aria-labelledby={`mat-day-h-${day.day}`}>
            <div className="day-head">
              <h2 id={`mat-day-h-${day.day}`}>
                <button type="button" className="day-toggle" aria-expanded={isOpen} aria-controls={`mat-day-body-${day.day}`}
                  onClick={() => setOpen((o) => ({ ...o, [day.day]: !isOpen }))} disabled={filtering}>
                  {!filtering && <span className="day-caret" aria-hidden="true">{isOpen ? '▾' : '▸'}</span>}
                  {t('schedule.day', { n: day.day, date: formatWeekday(day.date, locale) })}
                </button>
              </h2>
              <span className="phase-tag" lang="en">{day.phase}</span>
              {day.day === todayN && <span className="now-badge">{t('materials.today')}</span>}
              {items.length > 0 && <span className="day-count">{t('materials.count', { n: items.length })}</span>}
            </div>
            {isOpen && (
              <div id={`mat-day-body-${day.day}`}>
                {bySession.map(({ s, list }) => (
                  <div key={s.id} id={`mat-${s.id}`} className={`mat-session${params.get('session') === s.id ? ' target' : ''}`}>
                    <h3 className="mat-subhead"><Link to={`/schedule?s=${s.id}`}>{s.start}–{s.end} · <span lang="en">{s.title}</span></Link></h3>
                    <div className="grid">{list.map((m) => <Card key={m.title} m={m} />)}</div>
                  </div>
                ))}
                {rest.length > 0 && (
                  <div className="mat-session">
                    {bySession.length > 0 && <h3 className="mat-subhead">{t('materials.moreForDay')}</h3>}
                    <div className="grid">{rest.map((m) => <Card key={m.title} m={m} />)}</div>
                  </div>
                )}
                {!filtering && movedToCapstone && (
                  <p className="mat-note">{tx('materials.inCapstone', { link: <a href="#capstone" onClick={(e) => { e.preventDefault(); jump('capstone'); }}>{t('materials.capstoneEyebrow')}</a> })}</p>
                )}
              </div>
            )}
          </section>
        );
      })}

      {state === 'loading' && <p>{t('materials.loading')}</p>}
      {state === 'ok' && driveFiles.length > 0 && <SharedFolder files={driveFiles} forceOpen={filtering} />}
      {(state === 'off' || state === 'error') && (
        <p style={{ fontSize: '0.92rem' }}>
          {tx('materials.folderNote', { link: <a href={event.driveFolderUrl}>{t('materials.folderLink')}</a> })}
        </p>
      )}
    </>
  );
}

function CardHead({ m }) {
  const { t } = useI18n();
  const ty = typeOf(m);
  return (
    <div className="file-head">
      <FileIcon kind={m.icon && ty === 'link' ? m.icon : TYPE_ICON[ty]} label={t(`materials.kinds.${ty}`)} />
      {m.due && <span className="due-tag">{m.due}</span>}
    </div>
  );
}

function Card({ m }) {
  const { t } = useI18n();
  const action = m.capstone === 'action';
  const cls = `card file-card${action ? ' action-card' : ''}`;

  if (m.checklist) return <TeamChecklistCard due={m.due} action={action} reminder={false} />;

  if (m.page) {
    return (
      <article className={cls}>
        <CardHead m={m} />
        <h3 lang="en"><Link to={`/${m.page}`}>{m.title}</Link></h3>
        {m.meta ? <p className="file-meta" lang="en">{m.meta}</p> : <p className="file-meta">{t('materials.handoutMeta')}</p>}
        <Share compact url={`${event.siteUrl}#/${m.page}`} title={m.title} />
      </article>
    );
  }
  if (m.form) {
    // A survey-page form (e.g. a Google Form). Links go through #/survey?form=… so they keep working if the form is replaced.
    const f = survey.forms[m.form];
    if (!f || (!f.googleFormUrl && !f.questions?.length)) return null;
    return (
      <article className={cls} lang="en">
        <CardHead m={m} />
        <h3><Link to={`/survey?form=${m.form}`}>{m.title}</Link></h3>
        {m.meta && <p className="file-meta">{m.meta}</p>}
        <div className="btn-row card-actions">
          <Link className="btn primary" to={`/survey?form=${m.form}`}>{f.button || t('materials.openForm')}</Link>
          <QrButton form={m.form} title={m.title} />
        </div>
        <Share compact url={`${event.siteUrl}#/survey?form=${m.form}`} title={m.title} />
      </article>
    );
  }
  if (m.url) {
    const pdfHref = m.pdf && `${import.meta.env.BASE_URL}${m.pdf}`;
    return (
      <article className={cls} lang="en">
        <CardHead m={m} />
        <h3><a href={m.url}>{m.title}</a></h3>
        {m.meta && <p className="file-meta">{m.meta}</p>}
        {(m.pdf || m.qr) && (
          <div className="btn-row card-actions">
            {m.pdf && <a className="btn" href={m.url}>{t('materials.openSlides')}</a>}
            {m.pdf && <a className="btn" href={pdfHref}>{t('materials.pdfButton', { n: m.pages })}</a>}
            {m.qr && <QrButton link={m.url} title={m.title} />}
          </div>
        )}
        {m.howto && HOWTOS[m.howto.id] && (
          <details className="howto">
            <summary className="share-btn">{m.howto.label}</summary>
            <div className="howto-body">
              <Blocks blocks={parse(HOWTOS[m.howto.id])} codeLabel={(lang) => (lang === 'bash' ? 'Terminal' : lang || t('prompts.copyText'))} />
            </div>
          </details>
        )}
        <Share compact url={m.url} title={m.title} />
      </article>
    );
  }
  const href = `${import.meta.env.BASE_URL}${m.file}`;
  return (
    <article className={cls} lang="en">
      <CardHead m={m} />
      <h3><a href={href} download={m.file.endsWith('.pdf') ? undefined : ''}>{m.title}</a></h3>
      <p className="file-meta">{m.meta || t('materials.pdfSlides', { n: m.pages })}</p>
      <Share compact url={new URL(href, window.location.origin).href} title={m.title} />
    </article>
  );
}

function SharedFolder({ files, forceOpen }) {
  const { t, locale } = useI18n();
  const days = Object.fromEntries(schedule.days.map((d) => [d.day, d]));
  const groups = {};
  for (const f of files) (groups[DAY_BY_FOLDER(f.folder)] ||= []).push(f);
  const keys = Object.keys(groups).map(Number).sort((a, b) => (a || 99) - (b || 99));
  return (
    <section id="mat-folder" className="day-block">
      <details className="folder-details" open={forceOpen || undefined}>
        <summary>
          <span className="eyebrow">{t('materials.folderEyebrow')}</span>
          <span className="folder-title">{t('materials.folderAll', { n: files.length })}</span>
        </summary>
        {keys.map((k) => (
          <div key={k} className="mat-session">
            <h3 className="mat-subhead">{days[k] ? t('schedule.day', { n: k, date: formatWeekday(days[k].date, locale) }) : t('materials.other')}</h3>
            <ul className="file-list">
              {groups[k].map((f) => {
                const title = readable(f.title || f.name);
                return (
                  <li key={f.id}>
                    <FileIcon kind={fileKind(f.mimeType, f.name)} />
                    <a href={f.viewUrl} lang="en">{title}</a>
                    {f.modifiedTime && <span className="file-date">{new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(new Date(f.modifiedTime))}</span>}
                    {f.pdfUrl && <a className="file-date" href={f.pdfUrl}>{t('materials.types.pdf')}</a>}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </details>
    </section>
  );
}
