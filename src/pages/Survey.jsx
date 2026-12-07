import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import survey from '../data/survey.json';
import event from '../data/event.json';
import { getStatus } from '../lib/time';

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

function Question({ q, value, onChange }) {
  if (q.type === 'single') {
    return (
      <div className="options" role="radiogroup" aria-label={q.text}>
        {q.options.map((o) => (
          <button type="button" key={o} className="option" role="radio" aria-checked={value === o} onClick={() => onChange(o)}>{o}</button>
        ))}
      </div>
    );
  }
  if (q.type === 'multi') {
    const set = Array.isArray(value) ? value : [];
    return (
      <div className="options" role="group" aria-label={q.text}>
        {q.options.map((o) => (
          <button type="button" key={o} className="option" aria-pressed={set.includes(o)}
            onClick={() => onChange(set.includes(o) ? set.filter((x) => x !== o) : [...set, o])}>{o}</button>
        ))}
      </div>
    );
  }
  if (q.type === 'scale') {
    return (
      <>
        <div className="scale" role="radiogroup" aria-label={q.text}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} className="option" role="radio" aria-checked={value === n} onClick={() => onChange(n)}
              aria-label={`${n}${survey.scaleLabels[n] ? ` (${survey.scaleLabels[n]})` : ''}`}>{n}</button>
          ))}
        </div>
        <div className="scale-labels" aria-hidden="true"><span>1 · {survey.scaleLabels['1']}</span><span>{survey.scaleLabels['5']} · 5</span></div>
      </>
    );
  }
  const max = q.maxLength || 140;
  return (
    <>
      <label className="sr-only" htmlFor={`q-${q.id}`}>{q.text}</label>
      {q.long ? (
        <textarea id={`q-${q.id}`} className="text-input" rows={5} autoFocus maxLength={max} value={value || ''}
          placeholder="Your answer" onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={`q-${q.id}`} className="text-input" type="text" autoFocus maxLength={max} value={value || ''} autoComplete="off"
          placeholder={q.oneWord ? 'One word' : 'Your answer'} onChange={(e) => onChange(e.target.value)} />
      )}
      <div className="counter">{(value || '').length}/{max}</div>
    </>
  );
}

function FormPicker() {
  return (
    <>
      <h1>Survey</h1>
      <p>{survey.notice}</p>
      <div className="grid">
        {Object.entries(survey.forms).map(([key, f]) => (
          <Link key={key} className="card" to={`/survey?form=${key}`} style={{ textDecoration: 'none' }}>
            <h3>{f.title}</h3><p style={{ margin: 0 }}>{f.intro}</p>
          </Link>
        ))}
      </div>
    </>
  );
}

export default function Survey() {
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
  if (!def) return (<><h1>Survey</h1><p className="error">We could not find this survey. Please check the link.</p></>);
  if (def.googleFormUrl) {
    return (<><h1>{def.title}</h1><p>Opening the survey… If nothing happens, <a href={def.googleFormUrl}>open the survey here</a>.</p></>);
  }
  if (!event.appsScriptUrl) {
    return (<div className="survey"><h1>{def.title}</h1><p className="card">Survey not open yet. Please try again when the presenter asks.</p></div>);
  }
  if (status === 'already' || status === 'done') {
    return (
      <div className="survey">
        <h1>Thank you!</h1>
        <p>{status === 'done' ? 'Your answers were saved.' : 'You already answered this survey on this device.'}</p>
        <Link className="btn" to="/">Back to home</Link>
      </div>
    );
  }

  const qs = def.questions;
  const total = qs.length;
  const q = step > 0 ? qs[step - 1] : null;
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
      setError(e.message === 'duplicate' ? 'You already answered this survey.' : 'We could not save your answers. Please check your connection and try again.');
    }
  }

  return (
    <div className="survey">
      <span className="eyebrow">{def.title}{day ? ` · Day ${day}` : ''}</span>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step} aria-label="Progress">
        <div style={{ width: `${(step / total) * 100}%` }} />
      </div>

      {step === 0 ? (
        <>
          <h1 style={{ fontSize: '1.8rem' }}>{def.intro}</h1>
          <p className="notice">{survey.notice}</p>
          {def.codeWord && (
            <div style={{ margin: '1.2rem 0' }}>
              <label htmlFor="codeword" style={{ color: 'var(--white)', fontWeight: 700 }}>Code word (optional)</label>
              <p style={{ fontSize: '0.92rem', margin: '0.2rem 0 0.5rem' }}>Choose a word you will remember on Friday. It links your answers on Monday and Friday. Do not use your name.</p>
              <input id="codeword" className="text-input" type="text" maxLength={40} autoComplete="off" value={codeWord} onChange={(e) => setCodeWord(e.target.value)} />
            </div>
          )}
          <div className="survey-nav"><span /><button type="button" className="btn primary" onClick={() => setStep(1)}>Start</button></div>
        </>
      ) : (
        <>
          <p className="sr-only" aria-live="polite">Question {step} of {total}</p>
          <div className="q-text">{q.text}</div>
          <Question key={q.id} q={q} value={answers[q.id]} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
          {error && <p className="error" role="alert" style={{ marginTop: '1rem' }}>{error}</p>}
          <div className="survey-nav">
            <button type="button" className="btn" onClick={() => setStep(step - 1)}>Back</button>
            {step < total ? (
              <button type="button" className="btn primary" onClick={() => setStep(step + 1)}>{hasAnswer ? 'Next' : 'Skip'}</button>
            ) : (
              <button type="button" className="btn primary" disabled={status === 'sending'} onClick={submit}>{status === 'sending' ? 'Sending…' : 'Send'}</button>
            )}
          </div>
          <p style={{ fontSize: '0.85rem', marginTop: '0.8rem' }}>Question {step} of {total}</p>
        </>
      )}
    </div>
  );
}
