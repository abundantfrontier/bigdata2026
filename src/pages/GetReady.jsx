import { Fragment, useEffect, useState } from 'react';
import gr from '../data/getready.json';
import event from '../data/event.json';
import { Caption, Val } from '../components/Layout';

const KEY = 'crbds26:checklist';

function Checklist() {
  const [done, setDone] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch { /* private mode */ } }, [done]);
  const count = gr.checklist.filter((c) => done[c.id]).length;
  return (
    <>
      <p aria-live="polite">{count} of {gr.checklist.length} done{count === gr.checklist.length ? '. You are ready!' : '.'}</p>
      <ul className="checklist">
        {gr.checklist.map((c) => (
          <li key={c.id}>
            <label>
              <input type="checkbox" checked={!!done[c.id]} onChange={(e) => setDone({ ...done, [c.id]: e.target.checked })} />
              {c.label}
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function GetReady() {
  return (
    <>
      <h1>Get ready</h1>
      <Caption>{gr.intro}</Caption>

      <ol className="steps">
        {gr.steps.map((s) => (
          <li key={s.title}>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
            {s.code && <pre><code>{s.code}</code></pre>}
            {s.link && <p><a className="btn primary" href={s.link.href}>{s.link.label}</a></p>}
            {s.tbd && <p className="tbd-note"><strong>To be confirmed:</strong> {s.tbd}</p>}
          </li>
        ))}
      </ol>
      <p>{gr.computeNote}</p>

      <div className="section-head"><span className="eyebrow">Check your setup</span><h2>Ready for Monday?</h2></div>
      <Checklist />

      <div className="section-head"><span className="eyebrow">Before you come</span><h2>What you need to know</h2></div>
      <ul>
        {gr.prerequisites.map((p) => <li key={p}>{p}</li>)}
      </ul>

      <div className="section-head"><span className="eyebrow">On site</span><h2>At CeNAT</h2></div>
      <div className="card">
        <dl className="kv">
          <dt>Place</dt><dd>{event.venue.name}, {event.venue.building}</dd>
          <dt>Address</dt><dd>{event.venue.address}</dd>
          <dt>Hours</dt><dd>{event.dailyHours}, Costa Rica time</dd>
          {gr.onSite.map((o) => (<Fragment key={o.label}><dt>{o.label}</dt><dd><Val v={o.value} /></dd></Fragment>))}
        </dl>
      </div>

      <div className="section-head"><span className="eyebrow">Help</span><h2>Need help?</h2></div>
      <p>Ask a helper in the room. For questions before the school, write to <a href={`mailto:${event.contact.email}`}>{event.contact.email}</a>.</p>
    </>
  );
}
