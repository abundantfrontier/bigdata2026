import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import survey from '../data/survey.json';
import event from '../data/event.json';
import { getStatus } from '../lib/time';
import { useI18n } from '../i18n';
import QrButton from '../components/QrDialog';
import TeamChecklistCard from '../components/TeamChecklist';
import Share from '../components/Share';
import FileIcon from '../components/FileIcon';

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

function deviceId() {
  let id = store.get('crbds26:device');
  if (!id) {
    id = (crypto.randomUUID && crypto.randomUUID()) || String(Math.random()).slice(2) + Date.now();
    store.set('crbds26:device', id);
  }
  return id;
}

/**
 * Answers are always stored with the English option values from survey.json,
 * so results add up across languages. Only the labels are translated.
 */
function Question({ q, text, value, onChange }) {
  const { t, tc } = useI18n();
  const label = (o) => tc(`survey.options.${o}`, o);
  if (q.type === 'single') {
    return (
      <div className="options" role="radiogroup" aria-label={text}>
        {q.options.map((o) => (
          <button type="button" key={o} className="option" role="radio" aria-checked={value === o} onClick={() => onChange(o)}>{label(o)}</button>
        ))}
      </div>
    );
  }
  if (q.type === 'multi') {
    const set = Array.isArray(value) ? value : [];
    return (
      <div className="options" role="group" aria-label={text}>
        {q.options.map((o) => (
          <button type="button" key={o} className="option" aria-pressed={set.includes(o)}
            onClick={() => onChange(set.includes(o) ? set.filter((x) => x !== o) : [...set, o])}>{label(o)}</button>
        ))}
      </div>
    );
  }
  if (q.type === 'scale') {
    const low = tc('survey.scaleLabels.1', survey.scaleLabels['1']);
    const high = tc('survey.scaleLabels.5', survey.scaleLabels['5']);
    return (
      <>
        <div className="scale" role="radiogroup" aria-label={text}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} className="option" role="radio" aria-checked={value === n} onClick={() => onChange(n)}
              aria-label={n === 1 ? `1 (${low})` : n === 5 ? `5 (${high})` : String(n)}>{n}</button>
          ))}
        </div>
        <div className="scale-labels" aria-hidden="true"><span>1 · {low}</span><span>{high} · 5</span></div>
      </>
    );
  }
  const max = q.maxLength || 140;
  return (
    <>
      <label className="sr-only" htmlFor={`q-${q.id}`}>{text}</label>
      {q.long ? (
        <textarea id={`q-${q.id}`} className="text-input" rows={5} autoFocus maxLength={max} value={value || ''}
          placeholder={t('survey.yourAnswer')} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={`q-${q.id}`} className="text-input" type="text" autoFocus maxLength={max} value={value || ''} autoComplete="off"
          placeholder={q.oneWord ? t('survey.oneWord') : t('survey.yourAnswer')} onChange={(e) => onChange(e.target.value)} />
      )}
      <div className="counter">{(value || '').length}/{max}</div>
    </>
  );
}

function FormPicker() {
  const { t, tc } = useI18n();
  return (
    <>
      <h1>{t('survey.title')}</h1>
      <p>{tc('survey.notice', survey.notice)}</p>
      <div className="grid">
        {Object.entries(survey.forms).map(([key, f]) => {
          // A Google-Form-only entry stays hidden until its form link is set.
          if (!f.googleFormUrl && !f.questions?.length) return null;
          const title = tc(`survey.forms.${key}.title`, f.title);
          return (
            <article key={key} className="card survey-card">
              {f.icon && <div className="file-head"><FileIcon kind={f.icon} /></div>}
              <h3>{f.qrImage ? <a href={f.googleFormUrl} target="_blank" rel="noopener noreferrer">{title}</a> : title}</h3>
              <p>{tc(`survey.forms.${key}.intro`, f.intro)}</p>
              <div className="btn-row">
                <Link className="btn primary" to={`/survey?form=${key}`}>{(f.button && tc(`survey.forms.${key}.button`, f.button)) || t('survey.take')}</Link>
                {f.qrImage
                  ? <QrButton link={f.googleFormUrl} image={f.qrImage} title={title} />
                  : <QrButton form={key} title={title} />}
              </div>
              {f.icon && <Share url={`${event.siteUrl}#/survey?form=${key}`} title={title} />}
            </article>
          );
        })}
        <TeamChecklistCard />
      </div>
    </>
  );
}

export default function Survey() {
  const { t, tc, tx } = useI18n();
  const [params] = useSearchParams();
  const formKey = params.get('form');
  const def = formKey ? survey.forms[formKey] : null;
  const session = params.get('session') || '';
  const st = getStatus();
  const day = def?.dayFromDate
    ? (st.state === 'day' ? st.day.day : Number(params.get('day')) || 0)
    : Number(params.get('day')) || (st.state === 'day' ? st.day.day : 0);
  const doneKey = `crbds26:done:${formKey}${def?.dayFromDate ? `:d${day}` : ''}`;

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [codeWord, setCodeWord] = useState('');
  const [status, setStatus] = useState(() => (store.get(doneKey) ? 'already' : 'idle'));
  const [error, setError] = useState('');

  useEffect(() => {
    if (def?.googleFormUrl) window.location.replace(def.googleFormUrl);
  }, [def]);

  if (!formKey) return <FormPicker />;
  if (!def) return (<><h1>{t('survey.title')}</h1><p className="error">{t('survey.notFound')}</p></>);

  const title = tc(`survey.forms.${formKey}.title`, def.title);
  if (def.googleFormUrl) {
    return (<><h1>{title}</h1><p>{tx('survey.opening', { link: <a href={def.googleFormUrl}>{t('survey.openingLink')}</a> })}</p></>);
  }
  if (!event.appsScriptUrl) {
    return (<div className="survey"><h1>{title}</h1><p className="card">{t('survey.notOpen')}</p></div>);
  }
  if (status === 'already' || status === 'done') {
    return (
      <div className="survey">
        <h1>{t('survey.thanks')}</h1>
        <p>{status === 'done' ? t('survey.saved') : t('survey.already')}</p>
        <Link className="btn" to="/">{t('survey.backHome')}</Link>
      </div>
    );
  }

  const qs = def.questions;
  const total = qs.length;
  const q = step > 0 ? qs[step - 1] : null;
  const qText = q ? tc(`survey.forms.${formKey}.questions.${q.id}`, q.text) : '';
  const hasAnswer = q && answers[q.id] !== undefined && answers[q.id] !== '' && !(Array.isArray(answers[q.id]) && !answers[q.id].length);

  async function submit() {
    setStatus('sending');
    setError('');
    const clean = {};
    for (const qq of qs) {
      const v = answers[qq.id];
      if (v === undefined || v === '') continue;
      clean[qq.id] = typeof v === 'string' ? v.trim().slice(0, qq.maxLength || 140) : v;
    }
    try {
      const res = await fetch(event.appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ form: formKey, session, day, codeWord: codeWord.trim().slice(0, 40), deviceId: deviceId(), answers: clean }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Not saved');
      store.set(doneKey, new Date().toISOString());
      setStatus('done');
    } catch (e) {
      setStatus('idle');
      setError(e.message === 'duplicate' ? t('survey.errDuplicate') : t('survey.errGeneric'));
    }
  }

  return (
    <div className="survey">
      <span className="eyebrow">{title}{day ? ` · ${t('survey.day', { n: day })}` : ''}</span>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step} aria-label={t('survey.progress')}>
        <div style={{ width: `${(step / total) * 100}%` }} />
      </div>

      {step === 0 ? (
        <>
          <h1 style={{ fontSize: '1.8rem' }}>{tc(`survey.forms.${formKey}.intro`, def.intro)}</h1>
          <p className="notice">{tc('survey.notice', survey.notice)}</p>
          {def.codeWord && (
            <div style={{ margin: '1.2rem 0' }}>
              <label htmlFor="codeword" style={{ color: 'var(--white)', fontWeight: 700 }}>{t('survey.codeWordLabel')}</label>
              <p style={{ fontSize: '0.92rem', margin: '0.2rem 0 0.5rem' }}>{t('survey.codeWordHelp')}</p>
              <input id="codeword" className="text-input" type="text" maxLength={40} autoComplete="off" value={codeWord} onChange={(e) => setCodeWord(e.target.value)} />
            </div>
          )}
          <div className="survey-nav"><span /><button type="button" className="btn primary" onClick={() => setStep(1)}>{t('survey.start')}</button></div>
        </>
      ) : (
        <>
          <p className="sr-only" aria-live="polite">{t('survey.questionOf', { n: step, total })}</p>
          <div className="q-text">{qText}</div>
          <Question key={q.id} q={q} text={qText} value={answers[q.id]} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
          {error && <p className="error" role="alert" style={{ marginTop: '1rem' }}>{error}</p>}
          <div className="survey-nav">
            <button type="button" className="btn" onClick={() => setStep(step - 1)}>{t('survey.back')}</button>
            {step < total ? (
              <button type="button" className="btn primary" onClick={() => setStep(step + 1)}>{hasAnswer ? t('survey.next') : t('survey.skip')}</button>
            ) : (
              <button type="button" className="btn primary" disabled={status === 'sending'} onClick={submit}>{status === 'sending' ? t('survey.sending') : t('survey.send')}</button>
            )}
          </div>
          <p style={{ fontSize: '0.85rem', marginTop: '0.8rem' }}>{t('survey.questionOf', { n: step, total })}</p>
        </>
      )}
    </div>
  );
}
