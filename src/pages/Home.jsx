import { Link } from 'react-router-dom';
import event from '../data/event.json';
import TokenChips, { HERO_WORDS, ChipList } from '../components/TokenChips';
import { Caption } from '../components/Layout';
import { getStatus, formatDayDate } from '../lib/time';

function SessionLine({ s, label }) {
  if (!s) return null;
  return (
    <p style={{ margin: '0.2rem 0' }}>
      <strong style={{ color: 'var(--white)' }}>{label}:</strong> {s.start}–{s.end} · {s.title}
    </p>
  );
}

function TodayCard() {
  const st = getStatus();
  let body;
  if (st.state === 'before') {
    body = (
      <>
        <div className="big">The school starts {formatDayDate(st.day.date)} at {st.next.start}.</div>
        <p>Please finish the setup steps before you arrive.</p>
        <div className="btn-row"><Link className="btn primary" to="/get-ready">Get ready</Link></div>
      </>
    );
  } else if (st.state === 'after') {
    body = (
      <>
        <div className="big">The school has ended. Thank you!</div>
        <p>Slides and team projects stay on this site.</p>
      </>
    );
  } else if (st.state === 'between') {
    body = <div className="big">Next school day: {formatDayDate(st.day.date)} at {st.next.start}.</div>;
  } else {
    const { day, current, next, finished } = st;
    body = (
      <>
        <div className="big">Day {day.day} · {day.theme}</div>
        <div style={{ marginBottom: '0.6rem' }}><ChipList items={day.steps} /></div>
        {finished ? (
          <p>Today's sessions are over. See you tomorrow!</p>
        ) : (
          <>
            <SessionLine s={current} label="Now" />
            <SessionLine s={next} label="Next" />
          </>
        )}
        <div className="btn-row" style={{ marginTop: '0.8rem' }}>
          <Link className="btn" to="/schedule">Full schedule</Link>
          <Link className="btn" to="/survey?form=pulse">End-of-day survey</Link>
        </div>
      </>
    );
  }
  const label = st.state === 'day' ? `Today · ${st.day.weekday} · ${st.day.phase}` : 'Today';
  return (
    <section className="card today" aria-labelledby="today-label">
      <div className="label" id="today-label">{label}</div>
      {body}
    </section>
  );
}

export default function Home() {
  return (
    <>
      <section style={{ padding: '1.5rem 0 1rem' }}>
        <h1 style={{ margin: 0 }}><TokenChips words={HERO_WORDS} size="hero" as="span" label={event.courseTitle} /></h1>
        <p style={{ color: 'var(--white)', fontSize: '1.2rem', margin: '1.2rem 0 0.4rem', fontWeight: 600 }}>{event.tagline}</p>
        <Caption>{event.datesLabel} · {event.venue.name}, San José</Caption>
      </section>

      <TodayCard />

      <div className="section-head">
        <span className="eyebrow">Quick links</span>
      </div>
      <div className="grid">
        <Link className="card" to="/get-ready" style={{ textDecoration: 'none' }}>
          <h3>Get ready</h3><p style={{ margin: 0 }}>Create your TACC account and test your notebook.</p>
        </Link>
        <Link className="card" to="/schedule" style={{ textDecoration: 'none' }}>
          <h3>Schedule</h3><p style={{ margin: 0 }}>Five days, 8:30–16:30, Costa Rica time.</p>
        </Link>
        <Link className="card" to="/materials" style={{ textDecoration: 'none' }}>
          <h3>Slides</h3><p style={{ margin: 0 }}>Slide decks for each session.</p>
        </Link>
        <a className="card" href={event.jupyterUrl} style={{ textDecoration: 'none' }}>
          <h3>Notebooks</h3><p style={{ margin: 0 }}>Open jupyter.tacc.cloud.</p>
        </a>
      </div>

      <div className="section-head">
        <span className="eyebrow">About the week</span>
        <h2>Build each part. Then put it together.</h2>
      </div>
      <p>{event.description}</p>
      <p>You will build a tokenizer, embeddings, attention, a knowledge graph and semantic search. On Thursday your team chooses a final project: a chatbot or a prediction engine. On Friday every team presents.</p>
    </>
  );
}
