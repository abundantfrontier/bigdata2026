import { useEffect, useState } from 'react';
import event from '../data/event.json';
import schedule from '../data/schedule.json';
import materials from '../data/materials.json';
import { Caption } from '../components/Layout';
import { useI18n } from '../i18n';
import { formatWeekday } from '../lib/time';

/**
 * Decks hosted on the site (materials.json), by day. Below them, other files
 * from the shared Drive folder through the Apps Script backend
 * (action=materials). Drive files that are already hosted here are skipped.
 */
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
        const hosted = new Set(materials.decks.map((m) => m.source).filter(Boolean));
        setFiles((d.files || []).filter((f) => !hosted.has(f.title)));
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
          {decks.map((m) => (
            <a key={m.file} className="card" href={`${import.meta.env.BASE_URL}${m.file}`} style={{ textDecoration: 'none' }} lang="en">
              <div className="type">{m.kind}</div>
              <h3 style={{ margin: '0.25rem 0 0.4rem' }}>{m.title}</h3>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>{t('materials.pdfSlides', { n: m.pages })}</p>
            </a>
          ))}
        </div>
      </section>
    );
  });
}

function FileLink({ f }) {
  return (
    <li style={{ margin: '0.3rem 0' }}>
      <a href={f.viewUrl}>{f.title || f.name}</a>
      {f.pdfUrl && <> · <a href={f.pdfUrl}>PDF</a></>}
    </li>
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
            <ul>{bySession[s.id].map((f) => <FileLink key={f.id} f={f} />)}</ul>
          </div>
        ));
      })}
      {other.length > 0 && (
        <>
          <h3>{t('materials.other')}</h3>
          <ul>{other.map((f) => <FileLink key={f.id} f={f} />)}</ul>
        </>
      )}
    </>
  );
}
