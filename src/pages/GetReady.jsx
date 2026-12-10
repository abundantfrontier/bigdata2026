import { Fragment, useEffect, useState } from 'react';
import gr from '../data/getready.json';
import event from '../data/event.json';
import { Caption, Val } from '../components/Layout';
import { useI18n } from '../i18n';

const KEY = 'crbds26:checklist';

function Checklist() {
  const { t, tc } = useI18n();
  const [done, setDone] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch { /* private mode */ } }, [done]);
  const count = gr.checklist.filter((c) => done[c.id]).length;
  const total = gr.checklist.length;
  return (
    <>
      <p aria-live="polite">{t(count === total ? 'getready.ready' : 'getready.progress', { done: count, total })}</p>
      <ul className="checklist">
        {gr.checklist.map((c) => (
          <li key={c.id}>
            <label>
              <input type="checkbox" checked={!!done[c.id]} onChange={(e) => setDone({ ...done, [c.id]: e.target.checked })} />
              {tc(`getready.checklist.${c.id}`, c.label)}
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function GetReady() {
  const { t, tc, tx } = useI18n();
  return (
    <>
      <h1>{t('getready.title')}</h1>
      <Caption>{tc('getready.intro', gr.intro)}</Caption>

      <ol className="steps">
        {gr.steps.map((s, i) => (
          <li key={s.title}>
            <h3>{tc(`getready.steps.${i}.title`, s.title)}</h3>
            <p>{tc(`getready.steps.${i}.body`, s.body)}</p>
            {s.code && <pre lang="en"><code>{s.code}</code></pre>}
            {s.link && <p><a className="btn primary" href={s.link.href}>{tc(`getready.steps.${i}.link`, s.link.label)}</a></p>}
            {s.tbd && <p className="tbd-note"><strong>{t('getready.toConfirm')}</strong> {tc(`getready.steps.${i}.tbd`, s.tbd)}</p>}
          </li>
        ))}
      </ol>
      <p>{tc('getready.computeNote', gr.computeNote)}</p>

      <div className="section-head"><span className="eyebrow">{t('getready.checkEyebrow')}</span><h2>{t('getready.checkHeading')}</h2></div>
      <Checklist />

      <div className="section-head"><span className="eyebrow">{t('getready.beforeEyebrow')}</span><h2>{t('getready.beforeHeading')}</h2></div>
      <ul>
        {gr.prerequisites.map((p, i) => <li key={p}>{tc(`getready.prerequisites.${i}`, p)}</li>)}
      </ul>

      <div className="section-head"><span className="eyebrow">{t('getready.onSiteEyebrow')}</span><h2>{t('getready.onSiteHeading')}</h2></div>
      <div className="card">
        <dl className="kv">
          <dt>{t('getready.place')}</dt><dd>{event.venue.name}, {event.venue.building}</dd>
          <dt>{t('getready.address')}</dt><dd>{tc('event.address', event.venue.address)}</dd>
          <dt>{t('getready.hours')}</dt><dd>{t('getready.hoursValue', { hours: event.dailyHours })}</dd>
          {gr.onSite.map((o, i) => (
            <Fragment key={o.label}><dt>{tc(`getready.onSite.${i}`, o.label)}</dt><dd><Val v={o.value} /></dd></Fragment>
          ))}
        </dl>
      </div>

      <div className="section-head"><span className="eyebrow">{t('getready.helpEyebrow')}</span><h2>{t('getready.helpHeading')}</h2></div>
      <p>{tx('getready.helpText', { email: <a href={`mailto:${event.contact.email}`}>{event.contact.email}</a> })}</p>
    </>
  );
}
