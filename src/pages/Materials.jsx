import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import event from '../data/event.json';
import schedule from '../data/schedule.json';
import materials from '../data/materials.json';
import { Caption } from '../components/Layout';
import { useI18n } from '../i18n';
import { formatWeekday } from '../lib/time';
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
 * Decks hosted on the site (materials.json), by day. Below them, other files
 * from the shared Drive folder through the Apps Script backend
 * (action=materials). Drive files that are already hosted here are skipped.
 * Private data files (spreadsheets, survey responses, participant lists) are
 * never listed, even if they are put in the shared folder.
 */
const PRIVATE_NAME = /survey|participant|respuesta|encuesta|roster|attendee|registration|inscrip|account information/i;
const SPREADSHEET = /spreadsheet|sheet|excel|csv/i;
const isPrivate = (f) => PRIVATE_NAME.test(`${f.name || ''} ${f.title || ''}`) || SPREADSHEET.test(f.mimeType || '') || /\.(xlsx?|csv|tsv|ods)$/i.test(f.name || '');

export default function Materials() {
  const { t, tx } = useI18n();
  const [state, setState] = useState(event.appsScriptUrl ? 'loading' : 'off');
  const [files, setFiles] = useState([]);

  useEffect(() => {
    if (!event.appsScriptUrl) return;
    fetch(`${event.appsScriptUrl}?action=materials`)
      .then((r) => r.json())
      .then((d) => {
        if (!d.ok) throw new Error(d.error);
        const hosted = new Set(materials.decks.flatMap((m) => [].concat(m.source || [])));
        setFiles((d.files || []).filter((f) => !isPrivate(f) && !hosted.has(f.title) && !String(f.folder || '').toLowerCase().split('/').includes('old')));
        setState('ok');
      })
      .catch(() => setState('error'));
  }, []);

  return (
    <>
      <h1>{t('materials.title')}</h1>
      <Caption>{t('materials.caption')}</Caption>
      {t('materials.englishNote') && <p style={{ fontSize: '0.92rem' }}>{t('materials.englishNote')}</p>}
      <HostedDecks />
      {state === 'loading' && <p>{t('materials.loading')}</p>}
      {state === 'ok' && files.length > 0 && (
        <>
          <div className="section-head"><span className="eyebrow">{t('materials.folderEyebrow')}</span><h2>{t('materials.folderHeading')}</h2></div>
          <MaterialsList files={files} />
        </>
      )}
      {(state === 'off' || state === 'error') && (
        <p style={{ fontSize: '0.92rem' }}>
          {tx('materials.folderNote', { link: <a href={event.driveFolderUrl}>{t('materials.folderLink')}</a> })}
        </p>
      )}
    </>
  );
}

function HostedDecks() {
  const { t, locale } = useI18n();
  return schedule.days.map((day) => {
    const decks = materials.decks.filter((m) => m.day === day.day);
    if (!decks.length) return null;
    return (
      <section key={day.day} className="day-block" aria-labelledby={`mat-day-${day.day}`}>
        <div className="day-head">
          <h2 id={`mat-day-${day.day}`}>{t('schedule.day', { n: day.day, date: formatWeekday(day.date, locale) })}</h2>
          <span className="phase-tag" lang="en">{day.phase}</span>
        </div>
        <div className="grid">
          {decks.map((m) => {
            if (m.checklist) return <TeamChecklistCard key="checklist" />;
            if (m.page) {
              return (
                <article key={m.page} className="card file-card">
                  <div className="file-head">
                    <FileIcon kind="doc" />
                    <span className="type">{m.kind === 'doc' ? t('materials.docKind') : t('materials.handoutKind')}</span>
                  </div>
                  <h3 lang="en"><Link to={`/${m.page}`}>{m.title}</Link></h3>
                  {m.meta ? <p className="file-meta" lang="en">{m.meta}</p> : <p className="file-meta">{t('materials.handoutMeta')}</p>}
                  <Share url={`${window.location.origin}${window.location.pathname}#/${m.page}`} title={m.title} />
                </article>
              );
            }
            if (m.form) {
              // A survey-page form (e.g. a Google Form). Links go through #/survey?form=… so they keep working if the form is replaced.
              const f = survey.forms[m.form];
              if (!f || (!f.googleFormUrl && !f.questions?.length)) return null;
              const url = `${event.siteUrl}#/survey?form=${m.form}`;
              return (
                <article key={m.form} className="card file-card" lang="en">
                  <div className="file-head">
                    <FileIcon kind={m.icon || 'form'} />
                    <span className="type">{m.kind}</span>
                  </div>
                  <h3><Link to={`/survey?form=${m.form}`}>{m.title}</Link></h3>
                  {m.meta && <p className="file-meta">{m.meta}</p>}
                  <div className="btn-row"><QrButton form={m.form} title={m.title} /></div>
                  <Share url={url} title={m.title} />
                </article>
              );
            }
            if (m.url) {
              return (
                <article key={m.url} className="card file-card" lang="en">
                  <div className="file-head">
                    <FileIcon kind={m.icon || 'link'} />
                    <span className="type">{m.kind}</span>
                  </div>
                  <h3><a href={m.url}>{m.title}</a></h3>
                  {m.meta && <p className="file-meta">{m.meta}</p>}
                  {m.howto && HOWTOS[m.howto.id] && (
                    <details className="howto">
                      <summary className="share-btn">{m.howto.label}</summary>
                      <div className="howto-body">
                        <Blocks blocks={parse(HOWTOS[m.howto.id])} codeLabel={(lang) => (lang === 'bash' ? 'Terminal' : lang || t('prompts.copyText'))} />
                      </div>
                    </details>
                  )}
                  {m.qr && <div className="btn-row"><QrButton link={m.url} title={m.title} /></div>}
                  <Share url={m.url} title={m.title} />
                </article>
              );
            }
            const href = `${import.meta.env.BASE_URL}${m.file}`;
            return (
              <article key={m.file} className="card file-card" lang="en">
                <div className="file-head">
                  <FileIcon kind={fileKind('', m.file)} />
                  <span className="type">{m.kind}</span>
                </div>
                <h3><a href={href} download={m.file.endsWith('.pdf') ? undefined : ''}>{m.title}</a></h3>
                <p className="file-meta">{m.meta || t('materials.pdfSlides', { n: m.pages })}</p>
                <Share url={new URL(href, window.location.origin).href} title={m.title} />
              </article>
            );
          })}
        </div>
      </section>
    );
  });
}

function FileCard({ f }) {
  const { t } = useI18n();
  const title = f.title || f.name;
  return (
    <article className="card file-card">
      <div className="file-head"><FileIcon kind={fileKind(f.mimeType, f.name)} /></div>
      <h3><a href={f.viewUrl}>{title}</a></h3>
      {f.pdfUrl && <p className="file-meta"><a href={f.pdfUrl}>{t('materials.types.pdf')}</a></p>}
      <Share url={f.viewUrl} title={title} />
    </article>
  );
}

function MaterialsList({ files }) {
  const { t, st } = useI18n();
  const bySession = {};
  const other = [];
  for (const f of files) {
    if (f.sessionId) (bySession[f.sessionId] ||= []).push(f);
    else other.push(f);
  }
  const known = new Set(schedule.days.flatMap((d) => d.sessions.map((s) => s.id)));
  for (const id of Object.keys(bySession)) if (!known.has(id)) { other.push(...bySession[id]); delete bySession[id]; }

  return (
    <>
      {schedule.days.map((day) => {
        const sessions = day.sessions.filter((s) => bySession[s.id]);
        if (!sessions.length) return null;
        return sessions.map((s) => (
          <div key={s.id} className="card" style={{ marginBottom: '0.75rem' }}>
            <h3>{st(s)}</h3>
            <div className="type">{s.id} · {s.start}–{s.end}</div>
            <div className="grid">{bySession[s.id].map((f) => <FileCard key={f.id} f={f} />)}</div>
          </div>
        ));
      })}
      {other.length > 0 && (
        <>
          <h3>{t('materials.other')}</h3>
          <div className="grid">{other.map((f) => <FileCard key={f.id} f={f} />)}</div>
        </>
      )}
    </>
  );
}
