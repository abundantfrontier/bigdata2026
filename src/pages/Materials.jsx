import { useEffect, useState } from 'react';
import event from '../data/event.json';
import schedule from '../data/schedule.json';
import materials from '../data/materials.json';
import { Caption } from '../components/Layout';

/**
 * Lists slide decks from the shared Drive folder through the Apps Script
 * backend (action=materials). Files named "D1-S3 - Title" are filed under
 * that session. Everything else goes under "Other materials".
 */
export default function Materials() {
  const [state, setState] = useState(event.appsScriptUrl ? 'loading' : 'off');
  const [files, setFiles] = useState([]);

  useEffect(() => {
    if (!event.appsScriptUrl) return;
    const url = `${event.appsScriptUrl}?action=materials`;
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        if (!d.ok) throw new Error(d.error);
        setFiles(d.files || []);
        setState('ok');
      })
      .catch(() => setState('error'));
  }, []);

  return (
    <>
      <h1>Materials</h1>
      <Caption>Slide decks for each day, as PDF. New decks appear here when they are added.</Caption>
      <HostedDecks />
      {state === 'ok' && files.length > 0 && (
        <>
          <div className="section-head"><span className="eyebrow">Shared folder</span><h2>More files</h2></div>
          <MaterialsList files={files} />
        </>
      )}
      {(state === 'off' || state === 'error') && (
        <p style={{ fontSize: '0.92rem' }}>
          More files may be in the <a href={event.driveFolderUrl}>shared folder</a>. If Google asks you to request access, please ask a helper.
        </p>
      )}
    </>
  );
}

function HostedDecks() {
  return schedule.days.map((day) => {
    const decks = materials.decks.filter((m) => m.day === day.day);
    if (!decks.length) return null;
    return (
      <section key={day.day} className="day-block" aria-labelledby={`mat-day-${day.day}`}>
        <div className="day-head">
          <h2 id={`mat-day-${day.day}`}>Day {day.day} · {day.weekday}</h2>
          <span className="phase-tag">{day.phase}</span>
        </div>
        <div className="grid">
          {decks.map((m) => {
            return (
              <a key={m.file} className="card" href={`${import.meta.env.BASE_URL}${m.file}`} style={{ textDecoration: 'none' }}>
                <div className="type">{m.kind}</div>
                <h3 style={{ margin: '0.25rem 0 0.4rem' }}>{m.title}</h3>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>PDF{m.pages ? ` · ${m.pages} slides` : ''}</p>
              </a>
            );
          })}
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
  const bySession = {};
  const other = [];
  for (const f of files) {
    if (f.sessionId) (bySession[f.sessionId] ||= []).push(f);
    else other.push(f);
  }
  const known = new Set(schedule.days.flatMap((d) => d.sessions.map((s) => s.id)));
  for (const id of Object.keys(bySession)) if (!known.has(id)) { other.push(...bySession[id]); delete bySession[id]; }

  if (!files.length) return <p className="card">No slides yet. Check back after the first session.</p>;
  return (
    <>
      {schedule.days.map((day) => {
        const sessions = day.sessions.filter((s) => bySession[s.id]);
        if (!sessions.length) return null;
        return (
          <section key={day.day} className="day-block">
            <div className="day-head"><h2>Day {day.day} · {day.weekday}</h2><span className="phase-tag">{day.phase}</span></div>
            {sessions.map((s) => (
              <div key={s.id} className="card" style={{ marginBottom: '0.75rem' }}>
                <h3>{s.title}</h3>
                <div className="type">{s.id} · {s.start}–{s.end}</div>
                <ul>{bySession[s.id].map((f) => <FileLink key={f.id} f={f} />)}</ul>
              </div>
            ))}
          </section>
        );
      })}
      {other.length > 0 && (
        <section className="day-block">
          <div className="day-head"><h2>Other materials</h2></div>
          <ul>{other.map((f) => <FileLink key={f.id} f={f} />)}</ul>
        </section>
      )}
    </>
  );
}
